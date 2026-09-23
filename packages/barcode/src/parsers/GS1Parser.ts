import { APPLICATION_IDENTIFIERS, ExtendedApplicationIdentifier } from "../identifiers/ApplicationIdentifiers";
import { validateGS1CheckDigit, validatePrintableAscii } from "../identifiers/Checksum";
import { normalizeGTIN } from "../identifiers/GTINNormalizer";
import DateParser from "./DateParser";
import { GS1Data, ParseResult } from "../types";

export class GS1Parser {
  /**
   * Parses a raw GS1 barcode string into structured AI fields.
   * Supports both human-readable parenthesized format e.g. "(01)00614141000057(10)LOT123"
   * and raw stream format using FNC1 / ASCII 29 (\u001D) group separators.
   *
   * Returns a typed ParseResult object ({ success: true, data: GS1Data } or { success: false, error: string }).
   */
  static parse(raw: string): ParseResult {
    if (typeof raw !== "string" || raw.trim().length === 0) {
      return { success: false, error: "Input string is empty or invalid." };
    }

    const cleanRaw = raw.replace(/\r|\n/g, "");

    // Check if human-readable parenthesized format
    if (cleanRaw.startsWith("(")) {
      return GS1Parser.parseParenthesized(cleanRaw, raw);
    } else {
      return GS1Parser.parseRawStream(cleanRaw, raw);
    }
  }

  /**
   * Helper to parse parenthesized GS1 strings like "(01)00614141000057(10)LOT123"
   */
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
        result.unknown[ai] = value;
        continue;
      }

      const valError = GS1Parser.validateAndFormatAIValue(ai, definition, value);
      if (valError.error) {
        return { success: false, error: valError.error };
      }

      (result as any)[definition.field] = valError.formattedValue;
    }

    return { success: true, data: result };
  }

  /**
   * Helper to parse raw stream GS1 strings with FNC1 / ASCII 29 separators.
   */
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

      (result as any)[definition.field] = valError.formattedValue;
    }

    return { success: true, data: result };
  }

  /**
   * Helper to validate and format AI value according to definition constraints.
   */
  private static validateAndFormatAIValue(
    ai: string,
    definition: ExtendedApplicationIdentifier,
    rawValue: string
  ): { formattedValue?: string; error?: string } {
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
