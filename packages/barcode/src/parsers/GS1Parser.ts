import { APPLICATION_IDENTIFIERS, ExtendedApplicationIdentifier } from "../identifiers/ApplicationIdentifiers";
import { validateGS1CheckDigit, validatePrintableAscii } from "../identifiers/Checksum";
import { normalizeGTIN } from "../identifiers/GTINNormalizer";
import DateParser from "./DateParser";
import { GS1Data, ParseResult } from "../types";

// Symbology identifiers and Application Identifier formats follow the GS1 standard (GS1, 2024).
// Symbology identifiers some scanners send before GS1 data: GS1-128, GS1 DataMatrix, GS1 QR and GS1 DataBar
export const GS1_SYMBOLOGY_PREFIXES = ["]C1", "]d2", "]Q3", "]e0"];

export class GS1Parser {
  static parse(raw: string): ParseResult {
    if (typeof raw !== "string" || raw.trim().length === 0) {
      return { success: false, error: "Input string is empty or invalid." };
    }

    let cleanRaw = raw.replace(/\r|\n/g, "");

    // The identifier only says the data is GS1, so it isn't part of the first field
    const prefix = GS1_SYMBOLOGY_PREFIXES.find((p) => cleanRaw.startsWith(p));
    if (prefix) {
      cleanRaw = cleanRaw.slice(prefix.length);
    }

    // Check if human-readable parenthesized format
    if (cleanRaw.startsWith("(")) {
      return GS1Parser.parseParenthesized(cleanRaw, raw);
    } else {
      return GS1Parser.parseRawStream(cleanRaw, raw);
    }
  }

  private static parseParenthesized(cleanRaw: string, originalRaw: string): ParseResult {
    const result: GS1Data = {
      raw: originalRaw,
      unknown: {},
    };

    const aiRegex = /\((\d{2,4})\)/g;
    let match: RegExpExecArray | null;
    const tokens: { ai: string; startValIndex: number }[] = [];

    while ((match = aiRegex.exec(cleanRaw)) !== null) {
      tokens.push({
        ai: match[1],
        startValIndex: match.index + match[0].length,
      });
    }

    if (tokens.length === 0) {
      return { success: false, error: "No valid Application Identifiers found in parenthesized format." };
    }

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const ai = token.ai;
      const definition = APPLICATION_IDENTIFIERS[ai];

      const endValIndex =
        i + 1 < tokens.length
          ? cleanRaw.lastIndexOf("(", tokens[i + 1].startValIndex - 1)
          : cleanRaw.length;

      let value = cleanRaw.substring(token.startValIndex, endValIndex);

      if (!definition) {
        // An unknown AI repeated with a different value is a conflict too
        if (result.unknown[ai] !== undefined && result.unknown[ai] !== value) {
          return { success: false, error: GS1Parser.conflictError(ai, result.unknown[ai], value) };
        }
        result.unknown[ai] = value;
        continue;
      }

      const valError = GS1Parser.validateAndFormatAIValue(ai, definition, value);
      if (valError.error) {
        return { success: false, error: valError.error };
      }

      const conflict = GS1Parser.setField(result, ai, definition, valError.formattedValue!);
      if (conflict) {
        return { success: false, error: conflict };
      }
    }

    return { success: true, data: result };
  }

  // Variable-length GS1 fields use a separator before a following element string (GS1, 2024).
  // Helper to parse raw stream GS1 strings with FNC1 / ASCII 29 separators.
  private static parseRawStream(cleanRaw: string, originalRaw: string): ParseResult {
    const result: GS1Data = {
      raw: originalRaw,
      unknown: {},
    };

    let index = 0;

    while (index < cleanRaw.length) {
      if (cleanRaw.charAt(index) === "\u001D") {
        index++;
        continue;
      }

      let ai: string | undefined;
      let definition: ExtendedApplicationIdentifier | undefined;

      // Try longest AI first (4 -> 3 -> 2 digits)
      for (const length of [4, 3, 2]) {
        const candidate = cleanRaw.substring(index, index + length);
        if (APPLICATION_IDENTIFIERS[candidate]) {
          ai = candidate;
          definition = APPLICATION_IDENTIFIERS[candidate];
          index += length;
          break;
        }
      }

      if (!ai || !definition) {
        const unknownKey = cleanRaw.substring(index, Math.min(index + 4, cleanRaw.length));
        result.unknown[unknownKey] = cleanRaw.substring(index);
        break;
      }

      let value = "";

      if (definition.length) {
        if (index + definition.length > cleanRaw.length) {
          return {
            success: false,
            error: `Insufficient length for AI (${ai}). Expected ${definition.length} characters.`,
          };
        }
        value = cleanRaw.substring(index, index + definition.length);
        index += definition.length;
      } else if (definition.variable) {
        const gs = cleanRaw.indexOf("\u001D", index);
        if (gs === -1) {
          value = cleanRaw.substring(index);
          index = cleanRaw.length;
        } else {
          value = cleanRaw.substring(index, gs);
          index = gs + 1;
        }
      }

      const valError = GS1Parser.validateAndFormatAIValue(ai, definition, value);
      if (valError.error) {
        return { success: false, error: valError.error };
      }

      const conflict = GS1Parser.setField(result, ai, definition, valError.formattedValue!);
      if (conflict) {
        return { success: false, error: conflict };
      }
    }

    return { success: true, data: result };
  }

  // Stores a field's value, or returns an error when the barcode already gave that field a different value
  private static setField(
    result: GS1Data,
    ai: string,
    definition: ExtendedApplicationIdentifier,
    value: string
  ): string | undefined {
    const fields = result as unknown as Record<string, string | undefined>;
    const existing = fields[definition.field];

    if (existing !== undefined && existing !== value) {
      return GS1Parser.conflictError(ai, existing, value);
    }

    fields[definition.field] = value;
    return undefined;
  }

  private static conflictError(ai: string, first: string, second: string): string {
    return `Conflicting values for AI (${ai}): '${first}' and '${second}'.`;
  }

   // Helper to validate and format AI value according to definition constraints.
  
  private static validateAndFormatAIValue(
    ai: string,
    definition: ExtendedApplicationIdentifier,
    rawValue: string
  ): { formattedValue?: string; error?: string } {
    // A recognised AI with nothing after it carries no data, so the barcode is malformed
    if (rawValue.length === 0) {
      return { error: `AI (${ai}) has no value.` };
    }

    // Check ASCII printable characters
    if (!validatePrintableAscii(rawValue)) {
      return { error: `Invalid character set in AI (${ai}) value: '${rawValue}'. Must be printable ASCII.` };
    }

    let formattedValue = rawValue;

    // Special handling for GTIN (AI 01): normalize EAN-8/12/13/14 first
    if (ai === "01") {
      try {
        formattedValue = normalizeGTIN(rawValue);
      } catch (err: any) {
        return { error: `Invalid GTIN in AI (01): ${err.message}` };
      }
    } else {
      // Check fixed length constraint for non-GTIN fields
      if (definition.length && rawValue.length !== definition.length) {
        return {
          error: `Invalid length for AI (${ai}): expected ${definition.length} characters, got ${rawValue.length}.`,
        };
      }
    }

    // Check variable length max limit constraint
    if (definition.variable && definition.maxLength && rawValue.length > definition.maxLength) {
      return {
        error: `Value for AI (${ai}) exceeds maximum allowed length of ${definition.maxLength} characters.`,
      };
    }

    // Formatter (e.g. date parsing for 11, 15, 17)
    if (definition.formatter) {
      try {
        formattedValue = definition.formatter(rawValue);
      } catch (err: any) {
        return { error: `Invalid date format in AI (${ai}): ${err.message}` };
      }
    }

    return { formattedValue };
  }
}

export default GS1Parser;

// GS1, 2024. GS1 General Specifications, Release 24.0. [pdf] [s.l.]: GS1. Available at: <https://www.gs1.org/docs/barcodes/GS1_General_Specifications.pdf> [Accessed 25 October 2026].
