import { useState } from "react";
import { Link } from "react-router";
import { Search, Plus, ScanBarcode, Filter, AlertTriangle, ChevronUp, ChevronDown, ArrowRight } from "lucide-react";
import { inventoryData } from "../data/mockData";

type SortKey = "name" | "quantity" | "unitPriceZAR" | "expiryDate";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Low Stock": "bg-amber-50 text-amber-700 border-amber-200",
    "Out of Stock": "bg-red-50 text-red-700 border-red-200",
    "Expired": "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${map[status] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
      {status}
    </span>
  );
}

export default function InventoryList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const categories = Array.from(new Set(inventoryData.map((i) => i.category)));

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filteredData = inventoryData
    .filter((item) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.nappiCode.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q) ||
        item.lotNumber.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      let av: string | number = a[sortKey] as string | number;
      let bv: string | number = b[sortKey] as string | number;
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (
      sortDir === "asc" ? <ChevronUp size={12} className="text-blue-600" /> : <ChevronDown size={12} className="text-blue-600" />
    ) : (
      <ChevronUp size={12} className="text-slate-300" />
    );

  const lowStockCount = inventoryData.filter(i => i.status === "Low Stock" || i.status === "Out of Stock").length;

  const expiryWarning = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff <= 0) return <span className="text-xs text-red-600 font-medium">Expired</span>;
    if (diff <= 90) return <span className="text-xs text-amber-600 font-medium">{new Date(dateStr).toLocaleDateString("en-ZA")} ⚠</span>;
    return <span className="text-xs text-slate-600">{new Date(dateStr).toLocaleDateString("en-ZA")}</span>;
  };

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Inventory Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage medical supplies, equipment and batch records</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/inventory/scan"
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors bg-white"
          >
            <ScanBarcode size={16} />
            Scan Barcode
          </Link>
          <Link
            to="/inventory/add"
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Plus size={16} />
            Add Item
          </Link>
        </div>
      </div>

      {/* Alert Banner */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 flex-1">
            <span className="font-semibold">{lowStockCount} items</span> are at low stock or out of stock — action required
          </p>
          <button
            onClick={() => setStatusFilter("Low Stock")}
            className="flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-900"
          >
            Filter <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filters */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search by name, SKU, NAPPI code, lot number…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 placeholder-slate-400 bg-slate-50"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-8 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
              >
                <option value="All">All Status</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left">
                  <button
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Product <SortIcon k="name" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">NAPPI Code</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Lot / Batch</th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => handleSort("quantity")}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Qty <SortIcon k="quantity" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => handleSort("unitPriceZAR")}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Unit Price (ZAR) <SortIcon k="unitPriceZAR" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() => handleSort("expiryDate")}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Expiry <SortIcon k="expiryDate" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-400 text-sm">
                    No inventory items match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-sm font-medium text-slate-900 leading-tight">{item.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.sku} · {item.manufacturer}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">{item.nappiCode}</span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{item.category}</td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs text-slate-600">{item.lotNumber}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-sm font-semibold ${item.quantity === 0 ? "text-red-600" : item.quantity <= item.reorderLevel ? "text-amber-700" : "text-slate-900"}`}>
                          {item.quantity.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-400">{item.unit}</span>
                      </div>
                      {item.quantity <= item.reorderLevel && item.quantity > 0 && (
                        <p className="text-xs text-amber-600">Below reorder ({item.reorderLevel})</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-900">
                      R {item.unitPriceZAR.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">{expiryWarning(item.expiryDate)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/inventory/${item.id}`}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing <span className="font-medium text-slate-700">{filteredData.length}</span> of{" "}
            <span className="font-medium text-slate-700">{inventoryData.length}</span> items
          </p>
          <div className="flex gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              {inventoryData.filter(i => i.status === "In Stock").length} In Stock
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              {inventoryData.filter(i => i.status === "Low Stock").length} Low Stock
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              {inventoryData.filter(i => i.status === "Out of Stock").length} Out of Stock
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
