import { describe, it, expect } from "vitest";
import GS1Parser from "../parsers/GS1Parser";

describe("GS1Parser", () => {
  describe("Human-Readable Parenthesized Format", () => {
    it("should parse parenthesized string with GTIN, Lot, Expiry, Serial", () => {
      // GTIN: 09780306406157, Lot: LOT123, Expiry: 251231 (2025-12-31), Serial: SER999
      const input = "(01)09780306406157(10)LOT123(17)251231(21)SER999";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.gtin).toBe("09780306406157");
        expect(result.data.lot).toBe("LOT123");
        expect(result.data.expiry).toBe("2025-12-31");
        expect(result.data.serial).toBe("SER999");
      }
    });

    it("should normalize GTIN (e.g., EAN-13 inside AI 01)", () => {
      // EAN-13: 9780306406157 -> GTIN-14: 09780306406157
      const input = "(01)9780306406157(10)BATCH1";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.gtin).toBe("09780306406157");
        expect(result.data.lot).toBe("BATCH1");
      }
    });

    it("should reject parenthesized string with invalid GTIN check digit", () => {
      const input = "(01)9780306406150(10)LOT123";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid GTIN");
      }
    });

    it("should reject parenthesized string with invalid date", () => {
      const input = "(01)09780306406157(17)251332";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Invalid date format");
      }
    });

    it("should reject variable-length AI exceeding max length", () => {
      const longLot = "A".repeat(25); // Max 20
      const input = `(01)09780306406157(10)${longLot}`;
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("exceeds maximum allowed length");
      }
    });
  });

  describe("Raw Stream Format (ASCII 29 FNC1 Separators)", () => {
    it("should parse raw stream with GS separators", () => {
      // AI 01 (14 digits), AI 10 (variable, terminated by GS \u001D), AI 17 (6 digits)
      const input = "010978030640615710LOT123\u001D17251231";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.gtin).toBe("09780306406157");
        expect(result.data.lot).toBe("LOT123");
        expect(result.data.expiry).toBe("2025-12-31");
      }
    });

    it("should parse raw stream when last variable AI reaches string end without GS", () => {
      const input = "010978030640615710LOT12345";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.gtin).toBe("09780306406157");
        expect(result.data.lot).toBe("LOT12345");
      }
    });

    it("should reject raw stream with non-printable ASCII in variable field", () => {
      const input = "010978030640615710LOT\u0007123";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("Must be printable ASCII");
      }
    });

    it("should handle unknown AIs gracefully in unknown object", () => {
      const input = "(9999)SOMEVALUE";
      const result = GS1Parser.parse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.unknown["9999"]).toBe("SOMEVALUE");
      }
    });

    it("should reject empty or invalid raw input", () => {
      expect(GS1Parser.parse("").success).toBe(false);
      expect(GS1Parser.parse("   ").success).toBe(false);
    });
  });
});
