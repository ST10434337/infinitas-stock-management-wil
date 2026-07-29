import type { GS1Data } from "../types";

export interface ScanResult {
    raw: string;
    data: GS1Data;
    scannedAt: Date;
}