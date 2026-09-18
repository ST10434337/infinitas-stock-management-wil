export interface GS1Data {
  raw: string;

  gtin?: string;

  lot?: string;

  serial?: string;

  expiry?: string;

  manufactureDate?: string;

  bestBefore?: string;

  variant?: string;

  manufacturerReference?: string;

  unknown: Record<string, string>;
}

export interface ApplicationIdentifier {
  field: keyof GS1Data;

  length?: number;

  variable?: boolean;

  formatter?: (value: string) => string;
}

export type ParseResult =
  | { success: true; data: GS1Data }
  | { success: false; error: string };