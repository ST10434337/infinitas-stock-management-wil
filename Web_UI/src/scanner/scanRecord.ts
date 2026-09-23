import type { GS1Data } from "@ihms/barcode";

export interface ScanRecordInput {
  rawBarcode: string;
  gtin?: string;
  batchNumber?: string;
  serialNumber?: string;
  lotNumber?: string;
  scanner: string;
  deviceName?: string;
  successful: boolean;
}

function getBrowserDeviceName(): string | undefined {
  return typeof navigator !== "undefined" && navigator ? navigator.userAgent : undefined;
}

/**
 * Builds the data saveBarcodeScan() needs from a successfully parsed GS1 scan.
 * GS1 has one "batch/lot" field (AI 10), so it fills both batchNumber and lotNumber.
 * batchId is not set yet: linking a scan to its ProductBatch needs a lookup query.
 */
export function toScanRecord(
  rawBarcode: string,
  parsed: GS1Data,
  deviceName: string | undefined = getBrowserDeviceName()
): ScanRecordInput {
  return {
    rawBarcode,
    gtin: parsed.gtin,
    batchNumber: parsed.lot,
    serialNumber: parsed.serial,
    lotNumber: parsed.lot,
    scanner: "BROWSER_CAMERA",
    deviceName,
    successful: true,
  };
}
