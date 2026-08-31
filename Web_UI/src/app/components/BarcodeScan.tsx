import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ScanBarcode, Camera, Search, CheckCircle2, XCircle, Package } from "lucide-react";
import { useGetProductByBarcode } from "@dataconnect/generated/react";

export default function BarcodeScan() {
  const navigate = useNavigate();
  const [barcode, setBarcode] = useState("");
  const [scannedItem, setScannedItem] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [scanning, setScanning] = useState(false);

  const { refetch: getProductByBarcode } = useGetProductByBarcode(
    { barcode: barcode.trim() },
    { enabled: false }
  );

const handleScan = async () => {
  if (!barcode.trim()) return;

  setScannedItem(null);
  setNotFound(false);

  try {
    const result = await getProductByBarcode();

    const item = result.data?.products?.[0];

    if (!item) {
      setScannedItem(null);
      setNotFound(true);
      return;
    }

    const firstBatch = item.productBatches?.[0];
    const firstInventory = firstBatch?.inventory?.[0];

    setScannedItem({
      ...item,
      lotNumber: firstBatch?.lotNumber || "N/A",
      expiryDate: firstBatch?.expiryDate || null,
      quantity: firstInventory?.quantity || 0,
      status: firstBatch?.status || "N/A",
      location: firstInventory?.location?.name || "N/A",
    });

    setNotFound(false);
  } catch (error) {
    console.error("Barcode lookup failed:", error);
    setScannedItem(null);
    setNotFound(true);
  }
};

  const statusColors: Record<string, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Low Stock": "bg-amber-50 text-amber-700 border-amber-200",
    "Out of Stock": "bg-red-50 text-red-700 border-red-200",
    "Expired": "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/inventory" className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Barcode Scanner</h1>
          <p className="text-sm text-slate-500 mt-0.5">Scan or enter barcode to look up inventory items instantly</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Scanner Panel */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">Camera Scanner</h3>
          </div>
          <div className="p-5 space-y-5">
            {/* Camera Preview */}
            <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
              {scanning ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white space-y-3">
                    <div className="animate-pulse">
                      <ScanBarcode size={56} className="mx-auto" />
                    </div>
                    <p className="text-sm font-medium">Scanning…</p>
                  </div>
                  {/* Scanning line animation */}
                  <div className="absolute inset-x-8 h-0.5 bg-blue-400/80 animate-bounce" style={{ top: "50%" }} />
                  <div className="absolute inset-4 border-2 border-blue-400/40 rounded-xl" />
                </div>
              ) : (
                <div className="text-center text-slate-500 space-y-3">
                  <Camera size={48} className="mx-auto text-slate-600" />
                  <div>
                    <p className="text-sm text-slate-400">Camera preview area</p>
                    <p className="text-xs text-slate-500 mt-1">Click "Start Scan" to activate camera</p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleScan}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors"
              style={{ background: "var(--ih-blue)" }}
            >
              <ScanBarcode size={18} />
              Search Barcode
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-xs text-slate-400">or enter manually</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Barcode / NAPPI Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => { setBarcode(e.target.value); setNotFound(false); }}
                  onKeyDown={(e) => e.key === "Enter" && handleScan()}
                  placeholder="Enter barcode number…"
                  className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50 font-mono"
                />
                <button
                  onClick={handleScan}
                  className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors bg-white"
                >
                  <Search size={15} />
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">Scan Results</h3>
          </div>
          <div className="p-5">
            {scannedItem ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
                  <p className="text-sm font-semibold text-emerald-800">Item found in inventory</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Product Name</label>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{scannedItem.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">SKU</label>
                      <p className="text-sm font-mono text-slate-900 mt-1">{scannedItem.sku}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">NAPPI Code</label>
                      <p className="text-sm font-mono text-slate-900 mt-1">{scannedItem.nappiCode}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Barcode</label>
                      <p className="text-sm font-mono text-slate-600 mt-1">{scannedItem.gtin}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Lot Number</label>
                      <p className="text-sm font-mono text-slate-600 mt-1">{scannedItem.lotNumber}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Manufacturer</label>
                      <p className="text-sm text-slate-900 mt-1">{scannedItem.manufacturer?.name || "N/A"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Expiry Date</label>
                      <p className="text-sm text-slate-900 mt-1">{new Date(scannedItem.expiryDate).toLocaleDateString("en-ZA")}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Quantity</label>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{scannedItem.quantity.toLocaleString()} {scannedItem.unit}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</label>
                      <div className="mt-1">
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusColors[scannedItem.status] || "bg-slate-100"}`}>
                          {scannedItem.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Location</label>
                    <p className="text-sm text-slate-900 mt-1">{scannedItem.location}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => navigate(`/inventory/${scannedItem.id}`)}
                    className="flex-1 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors"
                    style={{ background: "var(--ih-blue)" }}
                  >
                    View Full Details
                  </button>
                  <Link
                    to="/traceability"
                    className="flex-1 py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-center"
                  >
                    Trace Batch
                  </Link>
                </div>
              </div>
            ) : notFound ? (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <XCircle size={16} className="text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-800">No item found with barcode: <span className="font-mono font-semibold">{barcode}</span></p>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <Package size={48} className="mx-auto mb-4 text-slate-300" />
                <p className="text-sm font-medium text-slate-500">Waiting for scan</p>
                <p className="text-xs mt-1">Use the camera scanner or enter a barcode above</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
