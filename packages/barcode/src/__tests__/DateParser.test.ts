import { describe, it, expect } from "vitest";
import DateParser from "../parsers/DateParser";

describe("DateParser", () => {
  const fixedCurrentDate = new Date(2026, 1, 15); // Feb 15, 2026

  describe("isValid", () => {
    it("should validate correct YYMMDD dates", () => {
      expect(DateParser.isValid("260215", fixedCurrentDate)).toBe(true);
      expect(DateParser.isValid("251231", fixedCurrentDate)).toBe(true);
    });

    it("should validate DD=00 as valid last day of month", () => {
      expect(DateParser.isValid("260200", fixedCurrentDate)).toBe(true);
    });

    it("should reject invalid month 00 or > 12", () => {
      expect(DateParser.isValid("260015", fixedCurrentDate)).toBe(false);
      expect(DateParser.isValid("261315", fixedCurrentDate)).toBe(false);
    });

    it("should reject invalid day > 31 or invalid for month", () => {
      expect(DateParser.isValid("260230", fixedCurrentDate)).toBe(false); // Feb 30 invalid
      expect(DateParser.isValid("260431", fixedCurrentDate)).toBe(false); // Apr 31 invalid
    });
  });

  describe("parse", () => {
    it("should parse standard date in 20XX century", () => {
      expect(DateParser.parse("260215", fixedCurrentDate)).toBe("2026-02-15");
    });

    it("should use 50-year rolling window for 19XX century", () => {
      // 80 - 26 = 54 > 50 -> 1980
      expect(DateParser.parse("800520", fixedCurrentDate)).toBe("1980-05-20");
    });

    it("should calculate DD=00 as last day of month in normal year", () => {
      // Feb 2026 has 28 days
      expect(DateParser.parse("260200", fixedCurrentDate)).toBe("2026-02-28");
    });

    it("should calculate DD=00 as last day of month in leap year", () => {
      // Feb 2028 (leap year) has 29 days
      expect(DateParser.parse("280200", fixedCurrentDate)).toBe("2028-02-29");
    });

    it("should return Date object when requested asDate = true", () => {
      const parsed = DateParser.parse("260215", true, fixedCurrentDate);
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed.getFullYear()).toBe(2026);
      expect(parsed.getMonth()).toBe(1); // 0-indexed Feb
      expect(parsed.getDate()).toBe(15);
    });

    it("should throw for invalid date string", () => {
      expect(() => DateParser.parse("260231", fixedCurrentDate)).toThrow(/Invalid GS1 date string/);
    });
  });
});
