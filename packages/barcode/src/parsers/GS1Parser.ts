import { APPLICATION_IDENTIFIERS } from "../identifiers/ApplicationIdentifiers";
import { GS1Data, ApplicationIdentifier } from "../types";

export class GS1Parser {
  static parse(raw: string): GS1Data {
    // Keep GS/FNC1 separator (ASCII 29), remove only formatting
    const cleaned = raw
      .replace(/[()]/g, "")
      .replace(/\r|\n/g, "");

    const result: GS1Data = {
      raw,
      unknown: {},
    };

    let index = 0;

    while (index < cleaned.length) {
      let ai: string | undefined;
      let definition: ApplicationIdentifier | undefined;

      // Try longest AI first (4 → 3 → 2 digits)
      for (const length of [4, 3, 2]) {
        const candidate = cleaned.substring(index, index + length);

        if (APPLICATION_IDENTIFIERS[candidate]) {
          ai = candidate;
          definition = APPLICATION_IDENTIFIERS[candidate];
          index += length;
          break;
        }
      }

      if (!ai || !definition) {
        result.unknown[cleaned.substring(index, index + 4)] =
          cleaned.substring(index);
        break;
}

      let value = "";

      if (definition.length) {
        value = cleaned.substring(index, index + definition.length);
        index += definition.length;
      } else if (definition.variable) {
        const gs = cleaned.indexOf("\u001D", index);

        if (gs === -1) {
          value = cleaned.substring(index);
          index = cleaned.length;
        } else {
          value = cleaned.substring(index, gs);
          index = gs + 1;
        }
      }

      if (definition.formatter) {
        value = definition.formatter(value);
      }

      (result as any)[definition.field] = value;
    }

    return result;
  }
}

export default GS1Parser;