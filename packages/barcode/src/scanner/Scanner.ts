import type { ScanResult } from "./ScanResult";

export interface Scanner {

    process(rawBarcode: string): ScanResult;

}