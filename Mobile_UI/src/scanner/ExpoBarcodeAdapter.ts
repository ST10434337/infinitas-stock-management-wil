import { GS1Parser } from "@ihms/barcode";
import type { Scanner, ScanResult } from "@ihms/barcode";

export class ExpoBarcodeAdapter implements Scanner {

    process(rawBarcode: string): ScanResult {

        const data = GS1Parser.parse(rawBarcode);

        return {
            raw: rawBarcode,
            data,
            scannedAt: new Date(),
        };
    }

}