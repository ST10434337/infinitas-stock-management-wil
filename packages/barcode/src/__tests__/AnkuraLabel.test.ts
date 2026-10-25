// Test definitions and assertions use Vitest (Vitest, n.d.).
import { describe, it, expect } from "vitest";
import GS1Parser from "../parsers/GS1Parser";

// Expected field boundaries and identifier meanings follow the GS1 standard (GS1, 2024).
// The two barcodes on a Lifetech Ankura TAA Stent Graft box (left box of the photographed pair)
const TOP = "0106938370140238";
const BOTTOM_WITH_SEPARATOR = "1728072910253113\u001D212531130376";
const BOTTOM_WITHOUT_SEPARATOR = "1728072910253113212531130376";

describe("GS1Parser with the Ankura label barcodes", () => {
  it("reads the GTIN from the top barcode", () => {
    const result = GS1Parser.parse(TOP);

    expect(result).toEqual({ success: true, data: { raw: TOP, gtin: "06938370140238", unknown: {} } });
  });

  it("splits expiry, batch and serial in the bottom barcode when the separator is present", () => {
    const result = GS1Parser.parse(BOTTOM_WITH_SEPARATOR);

    expect(result).toEqual({
      success: true,
      data: {
        raw: BOTTOM_WITH_SEPARATOR,
        expiry: "2028-07-29",
        lot: "253113",
        serial: "2531130376",
        unknown: {},
      },
    });
  });

  it("does not invent a serial when the separator is missing, so the batch keeps the run-on digits", () => {
    const result = GS1Parser.parse(BOTTOM_WITHOUT_SEPARATOR);

    // Without the separator the batch can't be told apart from the serial, so nothing is split at "21"
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.lot).toBe("253113212531130376");
      expect(result.data.serial).toBeUndefined();
    }
  });

  it("strips a GS1-128 symbology identifier sent before the data", () => {
    const result = GS1Parser.parse(`]C1${BOTTOM_WITH_SEPARATOR}`);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.lot).toBe("253113");
      expect(result.data.serial).toBe("2531130376");
    }
  });
});

describe("GS1Parser field checks", () => {
  it.each([
    ["a raw batch with a separator straight after its AI", "10\u001D212531130376"],
    ["a raw serial at the very end", "0106938370140238\u001D21"],
    ["a bracketed batch with nothing in it", "(01)06938370140238(10)(21)2531130376"],
  ])("rejects %s", (_, input) => {
    const result = GS1Parser.parse(input);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/has no value/);
  });

  it.each([
    ["raw", "0106938370140238\u001D0106938370140047"],
    ["bracketed", "(10)253113(10)253114"],
  ])("rejects a %s identifier repeated with a different value", (_, input) => {
    const result = GS1Parser.parse(input);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/Conflicting values/);
  });

  it("accepts an identifier repeated with the same value", () => {
    const result = GS1Parser.parse("(01)06938370140238(01)06938370140238");

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.gtin).toBe("06938370140238");
  });

  it("keeps the recognised fields and the unrecognised rest of a raw barcode", () => {
    const result = GS1Parser.parse("01069383701402389912345");

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.gtin).toBe("06938370140238");
      expect(result.data.unknown).toEqual({ "9912": "9912345" });
    }
  });
});

// GS1, 2024. GS1 General Specifications, Release 24.0. [pdf] [s.l.]: GS1. Available at: <https://www.gs1.org/docs/barcodes/GS1_General_Specifications.pdf> [Accessed 25 October 2026].
// Vitest, n.d. Getting Started. [online] Available at: <https://vitest.dev/guide/> [Accessed 25 October 2026].
