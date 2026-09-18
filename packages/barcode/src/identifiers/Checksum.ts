export function calculateGS1CheckDigit(numericDigits: string): number {
  if (!/^\d+$/.test(numericDigits)) {
    throw new Error("Input must contain only numeric digits.");
  }

  let sum = 0;
  let multiplyByThree = true;

  for (let i = numericDigits.length - 1; i >= 0; i--) {
    const digit = parseInt(numericDigits.charAt(i), 10);
    sum += digit * (multiplyByThree ? 3 : 1);
    multiplyByThree = !multiplyByThree;
  }

  return (10 - (sum % 10)) % 10;
}

/**
 * Validates a numeric string (including its check digit) using the GS1 Modulo 10 algorithm.
 */
export function validateGS1CheckDigit(code: string): boolean {
  if (!/^\d+$/.test(code) || code.length < 2) {
    return false;
  }

  const payload = code.slice(0, -1);
  const expectedCheckDigit = calculateGS1CheckDigit(payload);
  const actualCheckDigit = parseInt(code.charAt(code.length - 1), 10);

  return expectedCheckDigit === actualCheckDigit;
}

/**
 * Validates whether a value contains only printable ASCII characters (ASCII 32 to 127).
 * Rejects control characters and unescaped non-printable characters.
 */
export function validatePrintableAscii(value: string): boolean {
  return /^[\x20-\x7E]*$/.test(value);
}