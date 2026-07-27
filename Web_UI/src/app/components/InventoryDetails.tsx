import { useParams, Link, useNavigate } from "react-router";
import { ArrowLeft, Edit, Package, MapPin, Calendar, Barcode, Shield, Thermometer, AlertTriangle, Activity } from "lucide-react";
import { inventoryData } from "../data/mockData";

function InfoField({ label, value, mono = false, icon }: { label: string; value: React.ReactNode; mono?: boolean; icon?: React.ReactNode }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
        {icon}
        {label}
      </label>
      <div className={`text-sm text-slate-900 ${mono ? "font-mono bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 inline-block" : ""}`}>
        {value}
      </div>
    </div>
  );
}

export default function InventoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const item = inventoryData.find((item) => item.id === id);

  if (!item) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Package size={48} className="mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Item Not Found</h3>
          <p className="text-slate-500 text-sm mb-4">The inventory item you are looking for does not exist.</p>
          <Link to="/inventory" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            ← Back to Inventory
          </Link>
        </div>
      </div>
    );
  }

  const daysToExpiry = Math.ceil((new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const stockPercent = Math.min(100, Math.round((item.quantity / (item.reorderLevel * 3)) * 100));

  const statusColor: Record<string, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Low Stock": "bg-amber-50 text-amber-700 border-amber-200",
    "Out of Stock": "bg-red-50 text-red-700 border-red-200",
    "Expired": "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/inventory")}
            className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{item.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm text-slate-500">SKU: {item.sku}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">NAPPI: {item.nappiCode}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to="/traceability"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-300 text-slate-700 bg-white rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Activity size={15} />
            Trace Batch
          </Link>
          <button
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Edit size={15} />
            Edit Item
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Product Information */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Package size={16} className="text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Product Information</h3>
            </div>
            <div className="p-5 grid grid-cols-2 gap-5">
              <InfoField label="Product Name" value={item.name} />
              <InfoField label="Category" value={item.category} />
              <InfoField label="Manufacturer" value={item.manufacturer} />
              <InfoField label="Country of Origin" value={item.countryOfOrigin} />
              <InfoField label="SKU" value={item.sku} mono />
              <InfoField label="NAPPI Code" value={item.nappiCode} mono />
              <div className="flex items-start gap-2">
                <InfoField label="Barcode" value={<span className="flex items-center gap-2"><Barcode size={16} className="text-slate-400" />{item.barcode}</span>} mono />
              </div>
              <InfoField label="Lot / Batch Number" value={item.lotNumber} mono />
            </div>
          </div>

          {/* Inventory Metrics */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <MapPin size={16} className="text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Inventory Details</h3>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-5">
                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Current Stock</p>
                  <p className="text-2xl font-bold text-slate-900">{item.quantity.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">{item.unit}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Reorder Level</p>
                  <p className="text-2xl font-bold text-slate-900">{item.reorderLevel.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">{item.unit}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Unit Price</p>
                  <p className="text-2xl font-bold text-slate-900">R {item.unitPriceZAR.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">ZAR (${item.unitPrice.toFixed(2)} USD)</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total Value</p>
                  <p className="text-2xl font-bold text-slate-900">
                    R {(item.quantity * item.unitPriceZAR).toLocaleString("en-ZA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-xs text-slate-500">ZAR</p>
                </div>
              </div>

              {/* Stock level bar */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-semibold text-slate-600">Stock Level</p>
                  <p className="text-xs text-slate-500">{stockPercent}% of target</p>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full transition-all ${
                      stockPercent > 50 ? "bg-emerald-500" : stockPercent > 20 ? "bg-amber-500" : "bg-red-500"
                    }`}
                    style={{ width: `${Math.max(2, stockPercent)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>0</span>
                  <span>Reorder: {item.reorderLevel}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <InfoField
                  label="Storage Location"
                  value={item.location}
                  icon={<MapPin size={12} />}
                />
                <InfoField
                  label="Expiry Date"
                  value={
                    <span className={daysToExpiry <= 90 ? "text-amber-700 font-semibold" : ""}>
                      {new Date(item.expiryDate).toLocaleDateString("en-ZA")}
                      {daysToExpiry <= 90 && daysToExpiry > 0 && ` (${daysToExpiry} days)`}
                      {daysToExpiry <= 0 && " (Expired)"}
                    </span>
                  }
                  icon={<Calendar size={12} />}
                />
              </div>
            </div>
          </div>

          {/* Compliance & Storage */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Shield size={16} className="text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Compliance & Storage</h3>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoField label="SAHPRA Registration" value={item.sahpraRegistration} mono />
              <InfoField
                label="Storage Requirements"
                value={<span className="flex items-center gap-2"><Thermometer size={14} className="text-blue-500" />{item.storageRequirements}</span>}
                icon={<Thermometer size={12} />}
              />
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Certifications</label>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1.5">
                    <Shield size={11} /> SAHPRA Registered
                  </span>
                  <span className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1.5">
                    <Shield size={11} /> ISO 13485
                  </span>
                  <span className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full flex items-center gap-1.5">
                    <Shield size={11} /> CE Marked
                  </span>
                  {item.countryOfOrigin === "USA" && (
                    <span className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full flex items-center gap-1.5">
                      <Shield size={11} /> FDA Cleared
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Current Status</h4>
            <span className={`px-3 py-1.5 text-sm font-semibold rounded-full border ${statusColor[item.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
              {item.status}
            </span>
            {(item.status === "Low Stock" || item.status === "Out of Stock") && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">
                    Stock is {item.status === "Out of Stock" ? "depleted" : "below reorder level"}. Consider placing a purchase order.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Quick Actions</h4>
            <div className="space-y-2">
              <button
                className="w-full py-2.5 px-4 text-sm font-medium text-white rounded-lg transition-colors"
                style={{ background: "var(--ih-blue)" }}
              >
                Adjust Quantity
              </button>
              <Link
                to="/traceability"
                className="block w-full py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-center"
              >
                View Traceability
              </Link>
              <Link
                to="/orders/create"
                className="block w-full py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-center"
              >
                Create Order
              </Link>
              <button className="w-full py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                Generate Report
              </button>
            </div>
          </div>

          {/* Key Metrics Summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Key Information</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Lot Number</span>
                <span className="text-xs font-mono font-medium text-slate-900">{item.lotNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Origin</span>
                <span className="text-xs font-medium text-slate-900">{item.countryOfOrigin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Location</span>
                <span className="text-xs font-medium text-slate-900 text-right max-w-32">{item.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Days to Expiry</span>
                <span className={`text-xs font-semibold ${daysToExpiry <= 90 ? "text-amber-600" : daysToExpiry <= 0 ? "text-red-600" : "text-emerald-700"}`}>
                  {daysToExpiry > 0 ? `${daysToExpiry} days` : "Expired"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
