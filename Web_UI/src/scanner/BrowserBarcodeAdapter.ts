import type { Scanner, ScanResult } from "@ihms/barcode";
import { GS1Parser } from "@ihms/barcode";

export class BrowserBarcodeAdapter implements Scanner {
    process(rawBarcode: string): ScanResult {
        return {
            raw: rawBarcode,
            data: GS1Parser.parse(rawBarcode),
            scannedAt: new Date(),
        };
    }
}