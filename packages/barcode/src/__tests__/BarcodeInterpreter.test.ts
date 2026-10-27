// Test definitions and assertions use Vitest (Vitest, n.d.).
import { describe, it, expect } from "vitest";
import { interpretBarcode } from "../parsers/BarcodeInterpreter";

describe("interpretBarcode", () => {
  describe("plain EAN and UPC barcodes", () => {
    it("reads an EAN-13 as a GTIN instead of as GS1 Application Identifiers", () => {
      // As GS1 data this would start with the unknown AI 97
      expect(interpretBarcode("9780306406157", "ean13")).toEqual({
        status: "complete",
        symbology: "ean13",
        data: { raw: "9780306406157", gtin: "09780306406157", unknown: {} },
      });
    });

    it("reads an EAN-8 as a GTIN padded to 14 digits", () => {
      const result = interpretBarcode("96385074", "ean8");

      expect(result.status).toBe("complete");
      if (result.status === "complete") expect(result.data.gtin).toBe("00000096385074");
    });

    it("accepts the 12 digits iOS reports for a UPC-A read as an EAN-13", () => {
      const result = interpretBarcode("036000291452", "ean13");

      expect(result.status).toBe("complete");
      if (result.status === "complete") expect(result.data.gtin).toBe("00036000291452");
    });

    it("understands scanner symbology names written in other styles", () => {
      const result = interpretBarcode("9780306406157", "EAN_13");

      expect(result.status).toBe("complete");
      if (result.status === "complete") expect(result.symbology).toBe("ean13");
    });

    it("treats an EAN-13 symbology identifier as the symbology", () => {
      const result = interpretBarcode("]E09780306406157");

      expect(result.status).toBe("complete");
      if (result.status === "complete") expect(result.data.gtin).toBe("09780306406157");
    });

    it.each([
      ["a wrong check digit", "9780306406150", "ean13"],
      ["the wrong number of digits", "978030640615", "ean8"],
      ["letters", "97803064O6157", "ean13"],
    ])("rejects an EAN with %s", (_, text, symbology) => {
      expect(interpretBarcode(text, symbology).status).toBe("invalid");
    });

    it("does not guess that numeric text with no symbology is an EAN", () => {
      expect(interpretBarcode("9780306406157").status).toBe("unsupported");
    });
  });

  describe("GS1 barcodes", () => {
    it("reads the Ankura top barcode", () => {
      expect(interpretBarcode("0106938370140238", "code128")).toEqual({
        status: "complete",
        symbology: "code128",
        data: { raw: "0106938370140238", gtin: "06938370140238", unknown: {} },
      });
    });

    it("reads the Ankura bottom barcode", () => {
      const result = interpretBarcode("1728072910253113\u001D212531130376", "code128");

      expect(result.status).toBe("complete");
      if (result.status === "complete") {
        expect(result.data).toMatchObject({ expiry: "2028-07-29", lot: "253113", serial: "2531130376" });
      }
    });

    it("marks a barcode with recognised and unrecognised content as partial", () => {
      const result = interpretBarcode("01069383701402389912345", "datamatrix");

      expect(result.status).toBe("partial");
      if (result.status === "partial") {
        expect(result.data.gtin).toBe("06938370140238");
        expect(result.data.unknown).toEqual({ "9912": "9912345" });
      }
    });

    it("treats a barcode with only unrecognised identifiers as unsupported", () => {
      expect(interpretBarcode("(9999)SOMEVALUE", "code128").status).toBe("unsupported");
    });

    it("passes on parser errors as invalid", () => {
      const result = interpretBarcode("(01)06938370140238(17)281332", "code128");

      expect(result.status).toBe("invalid");
      if (result.status === "invalid") expect(result.error).toContain("Invalid date format");
    });

    it("parses text with no symbology as GS1, as text-only callers expect", () => {
      expect(interpretBarcode("0106938370140238").status).toBe("complete");
    });
  });

  describe("content that isn't an inventory label", () => {
    it.each([
      "https://example.com/item?gtin=06938370140238",
      "www.example.com",
      "mailto:sales@example.com",
    ])("does not accept the QR link %s", (text) => {
      const result = interpretBarcode(text, "qr");

      expect(result.status).toBe("unsupported");
      if (result.status === "unsupported") expect(result.error).toMatch(/web link/i);
    });

    it("does not accept plain QR text", () => {
      expect(interpretBarcode("Hello world", "qr").status).toBe("unsupported");
    });

    it("does not accept a barcode type it can't read product details from", () => {
      expect(interpretBarcode("0106938370140238", "aztec").status).toBe("unsupported");
    });

    it.each(["", "   "])("treats empty text %j as invalid", (text) => {
      expect(interpretBarcode(text, "code128").status).toBe("invalid");
    });
  });
});

// Vitest, n.d. Getting Started. [online] Available at: <https://vitest.dev/guide/> [Accessed 25 October 2026].
