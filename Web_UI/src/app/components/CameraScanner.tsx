import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { GS1Parser, GS1Data } from "@ihms/barcode";
import { toast } from "sonner";
import { saveBarcodeScan } from "../../services/barcodeService";
import { Camera, CheckCircle2, AlertTriangle, RefreshCw, Play, Square } from "lucide-react";

export interface CameraScannerProps {
  onScanSuccess?: (parsedData: GS1Data, rawText: string) => void;
  onScanError?: (errorMsg: string, rawText?: string) => void;
  autoResumeTimeoutMs?: number;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  onScanSuccess,
  onScanError,
  autoResumeTimeoutMs = 3000,
}) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastParsedData, setLastParsedData] = useState<GS1Data | null>(null);
  const [errorHighlight, setErrorHighlight] = useState<boolean>(false);
  const [lastErrorMsg, setLastErrorMsg] = useState<string | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
 const autoResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastErrorToastTimeRef = useRef<number>(0);
  const regionId = "camera-scanner-viewport";

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoResumeTimerRef.current) {
        clearTimeout(autoResumeTimerRef.current);
      }
      if (scannerRef.current) {
        if (scannerRef.current.isScanning) {
          scannerRef.current.stop().catch((err) => console.error("Error stopping scanner:", err));
        }
      }
    };
  }, []);

  const startScanner = async () => {
    setCameraError(null);
    setLastParsedData(null);
    setLastErrorMsg(null);
    setErrorHighlight(false);

    if (autoResumeTimerRef.current) {
      clearTimeout(autoResumeTimerRef.current);
    }

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(regionId, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.DATA_MATRIX,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.ITF,
          ],
          verbose: false,
        });
      }

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        handleDecodedText,
        () => {
          // Frame read callback (ignoring transient frame decode errors)
        }
      );

      setIsScanning(true);
    } catch (err: any) {
      console.error("Failed to start camera scanner:", err);
      setCameraError(err?.message || "Could not access browser camera.");
      setIsScanning(false);
    }
  };

  const pauseOrStopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.pause(true);
      } catch (err) {
        console.error("Error pausing scanner:", err);
      }
    }
    setIsScanning(false);
  };

  const resumeScanner = async () => {
    setLastParsedData(null);
    setLastErrorMsg(null);
    setErrorHighlight(false);

    if (autoResumeTimerRef.current) {
      clearTimeout(autoResumeTimerRef.current);
    }

    if (scannerRef.current) {
      try {
        if (scannerRef.current.getState() === 2 /* PAUSED */) {
          scannerRef.current.resume();
          setIsScanning(true);
          return;
        }
      } catch (e) {
        console.warn("Resume failed, restarting scanner instance:", e);
      }
    }

    await startScanner();
  };

  const stopScannerCompletely = async () => {
    if (autoResumeTimerRef.current) {
      clearTimeout(autoResumeTimerRef.current);
    }
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    setIsScanning(false);
  };

  const handleDecodedText = async (rawBarcode: string) => {
    // Route raw scan output through GS1Parser.parse()
    const parseResult = GS1Parser.parse(rawBarcode);

    if (!parseResult.success) {
      // Malformed / invalid scan
      const errorMsg = parseResult.error || "Malformed GS1 scan";
      const now = Date.now();
      // Throttle error toasts to once every 2 seconds to avoid toast flooding
      if (now - lastErrorToastTimeRef.current > 2000) {
        lastErrorToastTimeRef.current = now;
        toast.error(errorMsg);
      }
      setLastErrorMsg(errorMsg);
      setErrorHighlight(true);

      if (onScanError) {
        onScanError(errorMsg, rawBarcode);
      }

      // Flash red border for 1.5 - 2 seconds
      setTimeout(() => {
        setErrorHighlight(false);
      }, 1800);

      return;
    }

    // Valid GS1 scan
    const parsedData: GS1Data = parseResult.data!;

    // 1. Pause active camera scanning briefly upon valid capture
    await pauseOrStopScanner();

    // 2. Display summary card
    setLastParsedData(parsedData);

    // 3. Persist valid scan via API / barcodeService
    try {
      await saveBarcodeScan({
        rawBarcode,
        gtin: parsedData.gtin,
        batchNumber: parsedData.lot,
        serialNumber: parsedData.serial,
        lotNumber: parsedData.lot,
        scanner: "BROWSER_CAMERA",
        successful: true,
      });
      toast.success("Barcode scan successfully recorded!");
    } catch (err: any) {
      console.error("Failed to save barcode scan:", err);
      toast.error("Failed to persist scan record.");
    }

    if (onScanSuccess) {
      onScanSuccess(parsedData, rawBarcode);
    }

    // Auto-resume timer if enabled
    if (autoResumeTimeoutMs > 0) {
      autoResumeTimerRef.current = setTimeout(() => {
        resumeScanner();
      }, autoResumeTimeoutMs);
    }
  };

  return (
    <div className="space-y-4">
      {/* Scanner Viewport Box */}
      <div
        className={`relative aspect-video bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center border-2 transition-all duration-300 ${
          errorHighlight
            ? "border-red-500 shadow-lg shadow-red-500/30"
            : isScanning
            ? "border-blue-500"
            : "border-slate-800"
        }`}
      >
        <div id={regionId} className="w-full h-full overflow-hidden" />

        {!isScanning && !lastParsedData && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-slate-400 bg-slate-900/90 z-10">
            <Camera size={48} className="mb-3 text-slate-500" />
            <p className="text-sm font-medium text-slate-300">Camera Live Stream</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Click "Start Camera" below to scan GS1 barcodes in real-time
            </p>
            {cameraError && (
              <p className="text-xs text-red-400 mt-3 font-mono bg-red-950/60 p-2 rounded border border-red-800/50">
                {cameraError}
              </p>
            )}
          </div>
        )}

        {/* Scanning status banner */}
        {isScanning && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white backdrop-blur">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              Live Camera Active
            </span>
          </div>
        )}

        {/* Error notification banner on viewport */}
        {errorHighlight && lastErrorMsg && (
          <div className="absolute bottom-3 left-3 right-3 bg-red-600/90 text-white px-3 py-2 rounded-lg text-xs font-medium backdrop-blur flex items-center gap-2 animate-bounce z-20">
            <AlertTriangle size={16} className="flex-shrink-0" />
            <span>{lastErrorMsg}</span>
          </div>
        )}
      </div>

      {/* Control Actions */}
      <div className="flex gap-2">
        {!isScanning ? (
          <button
            onClick={lastParsedData ? resumeScanner : startScanner}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            {lastParsedData ? <RefreshCw size={16} /> : <Play size={16} />}
            {lastParsedData ? "Scan Next Barcode" : "Start Camera Scanner"}
          </button>
        ) : (
          <button
            onClick={stopScannerCompletely}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
          >
            <Square size={16} />
            Stop Camera
          </button>
        )}
      </div>

      {/* Valid Scan Result Summary Card */}
      {lastParsedData && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-900">Valid GS1 Barcode Parsed</span>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
              Saved
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-500 font-medium">GTIN:</span>
              <p className="font-mono font-semibold text-slate-900">{lastParsedData.gtin || "—"}</p>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Batch / Lot:</span>
              <p className="font-mono font-semibold text-slate-900">
                {lastParsedData.lot || "—"}
              </p>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Serial Number:</span>
              <p className="font-mono text-slate-900">{lastParsedData.serial || "—"}</p>
            </div>
            <div>
              <span className="text-slate-500 font-medium">Expiration:</span>
              <p className="font-mono text-slate-900">
                {lastParsedData.expiry
                  ? new Date(lastParsedData.expiry).toLocaleDateString()
                  : "—"}
              </p>
            </div>
          </div>

          <div className="pt-1">
            <button
              onClick={resumeScanner}
              className="w-full py-2 px-3 text-xs font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors"
            >
              Scan Next Item
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraScanner;
