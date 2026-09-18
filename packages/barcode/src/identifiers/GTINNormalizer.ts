import { validateGS1CheckDigit } from "./Checksum";

const VALID_GTIN_LENGTHS = [8, 12, 13, 14];

export function normalizeGTIN(input: string): string {
  if (typeof input !== "string") {
    throw new Error("GTIN input must be a string.");
  }

  const trimmed = input.trim();

  if (!/^\d+$/.test(trimmed)) {
    throw new Error("GTIN must contain only numeric digits.");
  }

  if (!VALID_GTIN_LENGTHS.includes(trimmed.length)) {
    throw new Error(
      `Invalid GTIN length (${trimmed.length}). Must be 8, 12, 13, or 14 digits.`
    );
  }

  if (!validateGS1CheckDigit(trimmed)) {
    throw new Error(`Invalid GS1 check digit for input GTIN '${trimmed}'.`);
  }

  return trimmed.padStart(14, "0");
}

/**
 * Checks if a string is a valid GTIN-8, UPC-A, GTIN-13, or GTIN-14 with a valid GS1 check digit.
 */
export function isValidGTIN(input: string): boolean {
  try {
    normalizeGTIN(input);
    return true;
  } catch {
    return false;
  }
}
