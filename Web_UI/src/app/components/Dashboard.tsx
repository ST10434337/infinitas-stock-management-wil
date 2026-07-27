import { Link } from "react-router";
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Clock,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Truck,
  CalendarX,
} from "lucide-react";
import { inventoryData, ordersData } from "../data/mockData";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const monthlyRevenue = [
  { month: "Jan", revenue: 980450 },
  { month: "Feb", revenue: 1245800 },
  { month: "Mar", revenue: 890200 },
  { month: "Apr", revenue: 1560700 },
  { month: "May", revenue: 1320500 },
  { month: "Jun", revenue: 2063159 },
];

const CHART_COLORS = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
];

const formatZAR = (value: number) =>
  `R ${(value / 1000).toFixed(0)}k`;

const formatZARFull = (value: number) =>
  `R ${value.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Dashboard() {
  const totalInventoryValueZAR = inventoryData.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceZAR,
    0
  );
  const lowStockItems = inventoryData.filter(
    (item) => item.status === "Low Stock" || item.status === "Out of Stock"
  ).length;
  const pendingOrders = ordersData.filter(
    (order) => order.status === "Pending" || order.status === "Processing"
  ).length;
  const monthlyRevenueTotal = ordersData
    .filter((order) => order.status === "Delivered")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const expiringItems = inventoryData.filter((item) => {
    const expiry = new Date(item.expiryDate);
    const today = new Date();
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 180 && diffDays > 0;
  });

  const stats = [
    {
      label: "Total Inventory Value",
      value: formatZARFull(totalInventoryValueZAR),
      subtext: `${inventoryData.length} SKUs in stock`,
      icon: DollarSign,
      color: "bg-blue-600",
      link: "/valuation-report",
      trend: "+8.2%",
      trendUp: true,
    },
    {
      label: "Low Stock Alerts",
      value: lowStockItems.toString(),
      subtext: "Items requiring reorder",
      icon: AlertTriangle,
      color: "bg-amber-500",
      link: "/inventory",
      trend: null,
      trendUp: false,
    },
    {
      label: "Active Orders",
      value: pendingOrders.toString(),
      subtext: "Pending & in processing",
      icon: ShoppingCart,
      color: "bg-indigo-600",
      link: "/orders",
      trend: "+2 today",
      trendUp: true,
    },
    {
      label: "Revenue This Month",
      value: formatZARFull(monthlyRevenueTotal),
      subtext: "Delivered orders (ZAR)",
      icon: TrendingUp,
      color: "bg-emerald-600",
      link: "/invoices",
      trend: "+14.5%",
      trendUp: true,
    },
  ];

  const categoryData = inventoryData.reduce((acc, item) => {
    const existing = acc.find((a) => a.name === item.category);
    const val = item.quantity * item.unitPriceZAR;
    if (existing) {
      existing.value += val;
    } else {
      acc.push({ name: item.category, value: val });
    }
    return acc;
  }, [] as { name: string; value: number }[]).sort((a, b) => b.value - a.value);

  const recentOrders = ordersData.slice(0, 5);
  const lowStockProducts = inventoryData
    .filter((item) => item.status === "Low Stock" || item.status === "Out of Stock")
    .slice(0, 4);

  const statusIcon = (status: string) => {
    switch (status) {
      case "Delivered": return <CheckCircle2 size={14} className="text-emerald-600" />;
      case "Shipped": return <Truck size={14} className="text-blue-600" />;
      case "Processing": return <Clock size={14} className="text-amber-600" />;
      case "Cancelled": return <XCircle size={14} className="text-red-500" />;
      default: return <Clock size={14} className="text-slate-400" />;
    }
  };

  const statusBadge = (status: string) => {
    const classes: Record<string, string> = {
      Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Shipped: "bg-blue-50 text-blue-700 border-blue-200",
      Processing: "bg-amber-50 text-amber-700 border-amber-200",
      Pending: "bg-slate-50 text-slate-600 border-slate-200",
      Cancelled: "bg-red-50 text-red-700 border-red-200",
    };
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${classes[status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
        {statusIcon(status)}
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6" style={{ background: "var(--ih-bg)" }}>
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Operations Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Infinitas Health Supply Management — {new Date().toLocaleDateString("en-ZA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/inventory/add"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            Add Inventory
          </Link>
          <Link
            to="/orders/create"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-blue-50/40 transition-colors"
          >
            New Order
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.link}
              className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`${stat.color} p-2.5 rounded-lg text-white`}>
                  <Icon size={18} />
                </div>
                {stat.trend && (
                  <span className={`flex items-center gap-0.5 text-xs font-medium ${stat.trendUp ? "text-emerald-600" : "text-red-600"}`}>
                    <ArrowUpRight size={12} />
                    {stat.trend}
                  </span>
                )}
              </div>
              <div className="text-3xl font-bold tracking-tight text-slate-900 mb-1">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{stat.subtext}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-50 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Inventory Value</h3>
              <p className="text-xs text-slate-500 mt-0.5">Order revenue in ZAR (Jan – Jun 2026)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart 
              data={monthlyRevenue} 
              barSize={32} 
              margin={{ top: 10, right: 10, left: 10, bottom: 0 }} // Added left/right padding
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              
              {/* Increased width from 55 to 75 to keep values on one line */}
              <YAxis 
                tickFormatter={formatZAR} 
                tick={{ fontSize: 11, fill: "#94a3b8" }} 
                axisLine={false} 
                tickLine={false} 
                width={75} 
              />
              
              <Tooltip
                formatter={(v: number) => [`R ${v.toLocaleString("en-ZA")}`, "Revenue"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <Bar dataKey="revenue" fill="#1a56a4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory by Category Pie */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Inventory by Category</h3>
            <p className="text-xs text-slate-500 mt-0.5">Value distribution (ZAR)</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => [`R ${v.toLocaleString("en-ZA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, "Value"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {categoryData.slice(0, 4).map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i] }} />
                <span className="text-xs text-slate-600 truncate flex-1">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Orders</h3>
            <Link to="/orders" className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentOrders.map((order) => (
              <div key={order.id} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{order.hospital}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{order.orderNumber} · {order.items} items</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {statusBadge(order.status)}
                    <p className="text-xs font-semibold text-slate-900">
                      {order.totalAmount > 0 ? `R ${order.totalAmount.toLocaleString("en-ZA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : "—"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock & Expiry Alerts */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Stock & Expiry Alerts</h3>
            <Link to="/inventory" className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {lowStockProducts.map((item) => (
              <div key={item.id} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 leading-tight">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">NAPPI: {item.nappiCode}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-500">{item.quantity} {item.unit} remaining</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-full border ${
                        item.status === "Out of Stock"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {expiringItems.slice(0, 2).map((item) => {
              const diffDays = Math.ceil((new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              return (
                <div key={`exp-${item.id}`} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <CalendarX size={12} className="text-amber-500 flex-shrink-0" />
                        <p className="text-sm font-medium text-slate-900 leading-tight truncate">{item.name}</p>
                      </div>
                      <p className="text-xs text-amber-600 mt-0.5 font-medium">Expires in {diffDays} days ({new Date(item.expiryDate).toLocaleDateString("en-ZA")})</p>
                    </div>
                    <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                      Expiring
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
