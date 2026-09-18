import { describe, it, expect } from "vitest";
import { calculateGS1CheckDigit, validateGS1CheckDigit, validatePrintableAscii } from "../identifiers/Checksum";

describe("Checksum utils", () => {
  describe("calculateGS1CheckDigit", () => {
    it("should correctly calculate GS1 check digit for 13-digit EAN-13 payload", () => {
      // 978030640615 -> check digit 7
      expect(calculateGS1CheckDigit("978030640615")).toBe(7);
    });

    it("should correctly calculate GS1 check digit for 7-digit EAN-8 payload", () => {
      // 9638507 -> payload 9638507 -> check digit 4
      expect(calculateGS1CheckDigit("9638507")).toBe(4);
    });

    it("should throw for non-numeric input", () => {
      expect(() => calculateGS1CheckDigit("1234A5")).toThrow("Input must contain only numeric digits.");
    });
  });

  describe("validateGS1CheckDigit", () => {
    it("should validate correct EAN-13 code", () => {
      expect(validateGS1CheckDigit("9780306406157")).toBe(true);
    });

    it("should validate correct EAN-8 code", () => {
      expect(validateGS1CheckDigit("96385074")).toBe(true);
    });

    it("should validate correct GTIN-14 code", () => {
      // 09780306406157 -> check digit 7
      expect(validateGS1CheckDigit("09780306406157")).toBe(true);
    });

    it("should reject incorrect check digit", () => {
      expect(validateGS1CheckDigit("9780306406150")).toBe(false);
    });

    it("should reject non-numeric or too short input", () => {
      expect(validateGS1CheckDigit("1")).toBe(false);
      expect(validateGS1CheckDigit("1234ABC")).toBe(false);
    });
  });

  describe("validatePrintableAscii", () => {
    it("should accept printable ASCII characters", () => {
      expect(validatePrintableAscii("LOT1234-ABC")).toBe(true);
      expect(validatePrintableAscii("Hello World !@#$%^&*()")).toBe(true);
    });

    it("should reject non-printable / control characters", () => {
      expect(validatePrintableAscii("LOT123\u0007")).toBe(false);
      expect(validatePrintableAscii("LOT\n123")).toBe(false);
    });
  });
});