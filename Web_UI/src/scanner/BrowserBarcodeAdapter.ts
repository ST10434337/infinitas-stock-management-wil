// NOTE: Not used anywhere yet and not tested. CameraScanner calls GS1Parser.parse() directly.
// Fixed: GS1Parser.parse() returns a ParseResult ({ success, data } | { success: false, error }),
// not GS1Data. process() now throws on a failed parse and returns the parsed `.data`.


import { GS1Parser } from "@ihms/barcode";
import type { Scanner, ScanResult } from "@ihms/barcode";

export class BrowserBarcodeAdapter implements Scanner {

    process(rawBarcode: string): ScanResult {

        const result = GS1Parser.parse(rawBarcode);

        // Scanner.process() has to return a ScanResult, so a failed parse is thrown instead.
        if (!result.success) {
            throw new Error(result.error);
        }

        return {
            raw: rawBarcode,
            data: result.data,
            scannedAt: new Date(),
        };
    }

}
