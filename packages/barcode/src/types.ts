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

// What a camera reading turned out to be: usable data (complete, or partial when some content wasn't recognised), or why it can't be used
export type BarcodeReading =
  | { status: "complete"; symbology: string | null; data: GS1Data }
  | { status: "partial"; symbology: string | null; data: GS1Data }
  | { status: "unsupported"; error: string }
  | { status: "invalid"; error: string };
