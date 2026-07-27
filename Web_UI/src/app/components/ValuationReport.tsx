import { Download, TrendingUp, Package, BarChart3, DollarSign } from "lucide-react";
import { inventoryData } from "../data/mockData";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

const CHART_COLORS = ["#1a56a4", "#16a34a", "#d97706", "#7c3aed", "#dc2626", "#0891b2", "#be185d", "#0f766e"];

const fmt = (v: number) => `R ${v.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtK = (v: number) => `R ${(v / 1000).toFixed(0)}k`;

export default function ValuationReport() {
  const categoryTotals = inventoryData.reduce((acc, item) => {
    const value = item.quantity * item.unitPriceZAR;
    if (!acc[item.category]) acc[item.category] = { value: 0, quantity: 0, items: 0 };
    acc[item.category].value += value;
    acc[item.category].quantity += item.quantity;
    acc[item.category].items += 1;
    return acc;
  }, {} as Record<string, { value: number; quantity: number; items: number }>);

  const totalValue = Object.values(categoryTotals).reduce((sum, cat) => sum + cat.value, 0);
  const totalItems = inventoryData.length;
  const totalQuantity = inventoryData.reduce((sum, item) => sum + item.quantity, 0);

  const categoryData = Object.entries(categoryTotals)
    .map(([category, data]) => ({
      category,
      name: category,
      ...data,
      percentage: (data.value / totalValue) * 100,
    }))
    .sort((a, b) => b.value - a.value);

  const topItems = inventoryData
    .map((item) => ({ ...item, totalValue: item.quantity * item.unitPriceZAR }))
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 5);

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Inventory Valuation Report</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Financial summary of inventory assets as at {new Date().toLocaleDateString("en-ZA")}
          </p>
        </div>
        <button className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium border border-slate-300 text-slate-700 bg-white rounded-lg hover:bg-slate-50 transition-colors">
          <Download size={15} />
          Export Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Inventory Value", value: fmt(totalValue), sub: "ZAR", icon: DollarSign, color: "bg-blue-600" },
          { label: "Unique SKUs", value: totalItems.toString(), sub: "Active items", icon: Package, color: "bg-indigo-600" },
          { label: "Total Units", value: totalQuantity.toLocaleString("en-ZA"), sub: "Across all categories", icon: TrendingUp, color: "bg-emerald-600" },
          { label: "Avg Value per SKU", value: fmt(totalValue / totalItems), sub: "ZAR per product line", icon: BarChart3, color: "bg-amber-600" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5">
            <div className={`${kpi.color} p-2.5 rounded-lg text-white w-fit mb-3`}>
              <kpi.icon size={18} />
            </div>
            <p className="text-xl font-bold text-slate-900">{kpi.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{kpi.label}</p>
            <p className="text-xs text-slate-400">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Bar chart */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-1">Value by Category (ZAR)</h3>
          <p className="text-xs text-slate-500 mb-4">Inventory asset value distribution</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData} layout="vertical" barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tickFormatter={fmtK} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} width={120} />
              <Tooltip formatter={(v: number) => [fmt(v), "Value"]} contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie + stock distribution */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-1">Category Share</h3>
          <p className="text-xs text-slate-500 mb-3">% of total inventory value</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [fmt(v), "Value"]} contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-1">
            {categoryData.slice(0, 4).map((cat, i) => (
              <div key={cat.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i] }} />
                  <span className="text-xs text-slate-600 truncate max-w-24">{cat.category}</span>
                </div>
                <span className="text-xs font-semibold text-slate-700">{cat.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Valuation by Category</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Items</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Units</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Value (ZAR)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">% of Portfolio</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Avg Value / SKU</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {categoryData.map((cat, i) => (
                <tr key={cat.category} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span className="text-sm font-medium text-slate-900">{cat.category}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{cat.items}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{cat.quantity.toLocaleString("en-ZA")}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">{fmt(cat.value)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-100 rounded-full h-1.5 max-w-24">
                        <div
                          className="h-1.5 rounded-full"
                          style={{ width: `${cat.percentage}%`, background: CHART_COLORS[i % CHART_COLORS.length] }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{cat.percentage.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{fmt(cat.value / cat.items)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 border-t border-slate-200">
              <tr>
                <td className="px-5 py-3 text-sm font-bold text-slate-900">Total</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900">{totalItems}</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900">{totalQuantity.toLocaleString("en-ZA")}</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900">{fmt(totalValue)}</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900">100.0%</td>
                <td className="px-4 py-3 text-sm font-bold text-slate-900">{fmt(totalValue / totalItems)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Top 5 Items */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Top 5 Most Valuable Items</h3>
        <div className="space-y-3">
          {topItems.map((item, index) => (
            <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: CHART_COLORS[index] }}
                >
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.quantity.toLocaleString()} {item.unit} × R {item.unitPriceZAR.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{fmt(item.totalValue)}</p>
                <p className="text-xs text-slate-400">{((item.totalValue / totalValue) * 100).toFixed(1)}% of total</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
