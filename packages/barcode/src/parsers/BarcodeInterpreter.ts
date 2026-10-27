import { normalizeGTIN } from "../identifiers/GTINNormalizer";
import { BarcodeReading, GS1Data } from "../types";
import { GS1Parser, GS1_SYMBOLOGY_PREFIXES } from "./GS1Parser";

// Barcode type names use the camera API (Expo, n.d.); GTIN/GS1 interpretation follows the standard (GS1, 2024).
// Plain product barcodes holding only a GTIN, and their digit counts (iOS drops a UPC-A's leading 0 and calls it an EAN-13)
const GTIN_SYMBOLOGIES: Record<string, number[]> = {
  ean13: [12, 13],
  ean8: [8],
  upca: [12],
};

// Barcode types that can carry GS1 Application Identifiers
const GS1_SYMBOLOGIES = ["code128", "datamatrix", "qr"];

// Symbology identifiers for plain EAN barcodes, and the symbology each one means
const EAN_SYMBOLOGY_PREFIXES: Record<string, string> = { "]E0": "ean13", "]E4": "ean8" };

// The GS1 fields that describe a product or batch, as opposed to the unknown leftovers
const RECOGNISED_FIELDS: (keyof GS1Data)[] = [
  "gtin",
  "lot",
  "serial",
  "expiry",
  "manufactureDate",
  "bestBefore",
  "variant",
  "manufacturerReference",
];

// A URI scheme such as https:, mailto: or tel:, or a bare www. address
const LINK = /^([a-z][a-z\d+.-]*:|www\.)/i;

// Scanners name symbologies differently (ean13, EAN_13, QR_CODE), so compare a lower-case form without punctuation
export function normalizeSymbology(symbology?: string | null): string | null {
  if (!symbology) {
    return null;
  }

  const name = symbology.toLowerCase().replace(/[^a-z\d]/g, "");
  return name === "qrcode" ? "qr" : name;
}

function readGtinBarcode(text: string, symbology: string): BarcodeReading {
  const digits = text.trim();

  if (!/^\d+$/.test(digits) || !GTIN_SYMBOLOGIES[symbology].includes(digits.length)) {
    return { status: "invalid", error: `This ${symbology.toUpperCase()} barcode doesn't hold a valid number.` };
  }

  try {
    return { status: "complete", symbology, data: { raw: text, gtin: normalizeGTIN(digits), unknown: {} } };
  } catch (err: any) {
    return { status: "invalid", error: err.message };
  }
}

function readGs1Barcode(text: string, symbology: string | null): BarcodeReading {
  // A link (usually in a QR code) is never an inventory label, even if its text happens to look like GS1 data
  if (LINK.test(text.trim())) {
    return { status: "unsupported", error: "This barcode is a web link, not a product label." };
  }

  const result = GS1Parser.parse(text);
  if (!result.success) {
    return { status: "invalid", error: result.error };
  }

  const hasRecognisedField = RECOGNISED_FIELDS.some((field) => result.data[field] !== undefined);
  if (!hasRecognisedField) {
    return { status: "unsupported", error: "No product details were found in this barcode." };
  }

  // Unknown content wasn't checked, so the reading is only partly understood
  const status = Object.keys(result.data.unknown).length > 0 ? "partial" : "complete";
  return { status, symbology, data: result.data };
}

// Reads EAN and UPC barcodes as GTINs and Code 128, DataMatrix and QR codes as GS1 data, or GS1 data when no type is given
export function interpretBarcode(text: string, symbology?: string | null): BarcodeReading {
  if (typeof text !== "string" || text.trim().length === 0) {
    return { status: "invalid", error: "The barcode was empty." };
  }

  let content = text;
  let type = normalizeSymbology(symbology);

  // A symbology identifier at the start says exactly what the barcode is, so it wins over the reported type
  const eanPrefix = Object.keys(EAN_SYMBOLOGY_PREFIXES).find((prefix) => content.startsWith(prefix));
  if (eanPrefix) {
    content = content.slice(eanPrefix.length);
    type = EAN_SYMBOLOGY_PREFIXES[eanPrefix];
  } else if (GS1_SYMBOLOGY_PREFIXES.some((prefix) => content.startsWith(prefix))) {
    // GS1Parser removes the identifier itself
    type = type && GS1_SYMBOLOGIES.includes(type) ? type : null;
  }

  if (type && GTIN_SYMBOLOGIES[type]) {
    return readGtinBarcode(content, type);
  }

  if (type === null || GS1_SYMBOLOGIES.includes(type)) {
    return readGs1Barcode(content, type);
  }

  return { status: "unsupported", error: `${symbology} barcodes can't be used to capture product details.` };
}

// Expo, n.d. Camera (Expo SDK 57). [online] Available at: <https://docs.expo.dev/versions/v57.0.0/sdk/camera/> [Accessed 25 October 2026].
// GS1, 2024. GS1 General Specifications, Release 24.0. [pdf] [s.l.]: GS1. Available at: <https://www.gs1.org/docs/barcodes/GS1_General_Specifications.pdf> [Accessed 25 October 2026].
