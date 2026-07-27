import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { ArrowLeft, Save, Info } from "lucide-react";

export default function AddInventory() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    manufacturer: "",
    sku: "",
    nappiCode: "",
    sahpraRegistration: "",
    barcode: "",
    quantity: "",
    unit: "",
    unitPriceZAR: "",
    currency: "ZAR",
    reorderLevel: "",
    expiryDate: "",
    lotNumber: "",
    location: "",
    storageRequirements: "",
    countryOfOrigin: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/inventory");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const inputClass = "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50 placeholder-slate-400";
  const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/inventory" className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Add New Inventory Item</h1>
          <p className="text-sm text-slate-500 mt-0.5">Register a new medical device or consumable in the system</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Product Identity */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Product Identity</h3>
              <p className="text-xs text-slate-500 mt-0.5">Core product identification and registration information</p>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className={inputClass} placeholder="e.g. Surgical Gloves — Latex Free (Size M)" required />
              </div>
              <div>
                <label className={labelClass}>Category *</label>
                <select name="category" value={formData.category} onChange={handleChange} className={inputClass} required>
                  <option value="">Select Category</option>
                  <option>PPE</option>
                  <option>Consumables</option>
                  <option>Diabetes Care</option>
                  <option>Diagnostics</option>
                  <option>Surgical Instruments</option>
                  <option>IV Supplies</option>
                  <option>Wound Care</option>
                  <option>Monitoring Equipment</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Manufacturer *</label>
                <input type="text" name="manufacturer" value={formData.manufacturer} onChange={handleChange} className={inputClass} placeholder="Manufacturer name" required />
              </div>
              <div>
                <label className={labelClass}>Country of Origin *</label>
                <input type="text" name="countryOfOrigin" value={formData.countryOfOrigin} onChange={handleChange} className={inputClass} placeholder="e.g. China, USA, Germany" required />
              </div>
              <div>
                <label className={labelClass}>SKU *</label>
                <input type="text" name="sku" value={formData.sku} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="e.g. GLV-LF-001" required />
              </div>
              <div>
                <label className={labelClass}>
                  NAPPI Code
                  <span className="ml-1 text-slate-400 font-normal normal-case tracking-normal">(SA National Pharmaceutical Product Interface)</span>
                </label>
                <input type="text" name="nappiCode" value={formData.nappiCode} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="e.g. 720459-001" />
              </div>
              <div>
                <label className={labelClass}>SAHPRA Registration</label>
                <input type="text" name="sahpraRegistration" value={formData.sahpraRegistration} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="e.g. SAHPRA/2022/001234" />
              </div>
              <div>
                <label className={labelClass}>Barcode *</label>
                <input type="text" name="barcode" value={formData.barcode} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="13-digit barcode" required />
              </div>
            </div>
          </div>

          {/* Stock & Pricing */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Stock & Pricing</h3>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Lot / Batch Number *</label>
                <input type="text" name="lotNumber" value={formData.lotNumber} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="e.g. LOT-2024-001" required />
              </div>
              <div>
                <label className={labelClass}>Expiry Date *</label>
                <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Quantity *</label>
                <input type="number" min="0" name="quantity" value={formData.quantity} onChange={handleChange} className={inputClass} placeholder="0" required />
              </div>
              <div>
                <label className={labelClass}>Unit of Measure *</label>
                <input type="text" name="unit" value={formData.unit} onChange={handleChange} className={inputClass} placeholder="e.g. units, pairs, strips, boxes" required />
              </div>
              <div>
                <label className={labelClass}>Unit Price (ZAR) *</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-medium">R</span>
                  <input type="number" step="0.01" min="0" name="unitPriceZAR" value={formData.unitPriceZAR} onChange={handleChange} className={`${inputClass} pl-8`} placeholder="0.00" required />
                </div>
              </div>
              <div>
                <label className={labelClass}>Reorder Level *</label>
                <input type="number" min="0" name="reorderLevel" value={formData.reorderLevel} onChange={handleChange} className={inputClass} placeholder="Minimum stock before reorder" required />
              </div>
            </div>
          </div>

          {/* Storage & Location */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Storage & Location</h3>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Storage Location *</label>
                <input type="text" name="location" value={formData.location} onChange={handleChange} className={inputClass} placeholder="e.g. Warehouse A — Shelf 12, Bay 3" required />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Storage Requirements</label>
                <input type="text" name="storageRequirements" value={formData.storageRequirements} onChange={handleChange} className={inputClass} placeholder="e.g. Room temperature (15–25°C), dry storage, away from direct sunlight" />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Save Options</h3>
            <div className="space-y-3">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors"
                style={{ background: "var(--ih-blue)" }}
              >
                <Save size={16} />
                Save to Inventory
              </button>
              <Link
                to="/inventory"
                className="block w-full text-center py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
            <div className="flex items-start gap-2">
              <Info size={15} className="text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-amber-900 mb-1">NAPPI Code Required</p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  The NAPPI (National Pharmaceutical Product Interface) code is required for all products sold to South African public hospitals.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
            <div className="flex items-start gap-2">
              <Info size={15} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-blue-900 mb-1">SAHPRA Registration</p>
                <p className="text-xs text-blue-800 leading-relaxed">
                  Ensure the product has valid SAHPRA registration before adding to inventory. Unregistered medical devices may not be legally distributed in South Africa.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
