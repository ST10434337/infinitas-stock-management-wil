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
import {
  useListInventory,
  useListOrders,
} from "@dataconnect/generated/react";
import{isBatchUsable} from "../../services/stockService";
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
} from "recharts";
import type {
  ListInventoryData,
  ListOrdersData,
} from "@dataconnect/generated";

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
  `R ${value.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatOrderStatus = (status: string) => {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "PROCESSING":
      return "Processing";
    case "SHIPPED":
      return "Shipped";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
};

export default function Dashboard() {
  const { data: inventoryQueryData } = useListInventory();
  const { data: ordersQueryData } = useListOrders();

  const inventoryRows: ListInventoryData["inventories"] =
    inventoryQueryData?.inventories ?? [];

  const orders: ListOrdersData["orders"] =
    ordersQueryData?.orders ?? [];

  const inventoryData = Array.from(
    inventoryRows.reduce<
      Map<
        string,
        {
          id: string;
          name: string;
          nappiCode: string;
          category: string;
          unit: string;
          minimumStock: number;
          quantity: number;
          totalValue: number;
          status: string;
        }
      >
    >((products, inventory) => {
      if(!isBatchUsable(inventory.batch))
        return products;
      const product = inventory.batch.product;
      const productId = product.id;
      const quantity = inventory.quantity ?? 0;

      const unitPriceZAR =
        inventory.batch.landedCost ??
        inventory.batch.purchasePrice ??
        0;

      const existing = products.get(productId);

      if (existing) {
        existing.quantity += quantity;
        existing.totalValue += quantity * unitPriceZAR;
      } else {
        products.set(productId, {
          id: productId,
          name: product.name,
          nappiCode: product.nappiCode ?? "",
          category: product.category ?? "Uncategorised",
          unit: product.unit ?? "",
          minimumStock: product.minimumStock ?? 0,
          quantity,
          totalValue: quantity * unitPriceZAR,
          status: "",
        });
      }

      return products;
    }, new Map())
  )
    .map(([, item]) => item)
    .map((item) => ({
      ...item,
      status:
        item.quantity === 0
          ? "Out of Stock"
          : item.quantity <= item.minimumStock
            ? "Low Stock"
            : "In Stock",
    }));

  const totalInventoryValueZAR = inventoryData.reduce(
    (sum, item) => sum + item.totalValue,
    0
  );

  const lowStockItems = inventoryData.filter(
    (item) =>
      item.status === "Low Stock" ||
      item.status === "Out of Stock"
  ).length;

  const pendingOrders = orders.filter(
    (order) =>
      String(order.status) === "PENDING" ||
      String(order.status) === "PROCESSING"
  ).length;

  const now = new Date();

  const monthlyRevenueTotal = orders
    .filter((order) => {
      const createdAt = new Date(order.createdAt);

      return (
        String(order.status) === "DELIVERED" &&
        createdAt.getMonth() === now.getMonth() &&
        createdAt.getFullYear() === now.getFullYear()
      );
    })
    .reduce(
      (sum, order) => sum + (order.total ?? 0),
      0
    );

  const monthlyRevenue = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        month: date.toLocaleDateString("en-ZA", {
          month: "short",
        }),
        revenue: orders
          .filter((order) => {
            const createdAt = new Date(order.createdAt);

            return (
              String(order.status) === "DELIVERED" &&
              createdAt.getMonth() === date.getMonth() &&
              createdAt.getFullYear() === date.getFullYear()
            );
          })
          .reduce(
            (sum, order) => sum + (order.total ?? 0),
            0
          ),
      };
    }
  );

  const expiringItems = Array.from(
    inventoryRows.reduce(
      (items, inventory) => {
        const expiryDate = inventory.batch.expiryDate;

        if (!expiryDate) {
          return items;
        }

        const expiry = new Date(expiryDate);

        const diffDays = Math.ceil(
          (expiry.getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        );

        if (diffDays <= 180 && diffDays > 0) {
          const id = `${inventory.batch.product.id}-${inventory.batch.batchNumber}`;

          if (!items.has(id)) {
            items.set(id, {
              id,
              name: inventory.batch.product.name,
              expiryDate,
            });
          }
        }

        return items;
      },
      new Map<
        string,
        {
          id: string;
          name: string;
          expiryDate: string;
        }
      >()
    )
  )
    .map(([, item]) => item)
    .sort(
      (a, b) =>
        new Date(a.expiryDate).getTime() -
        new Date(b.expiryDate).getTime()
    );

  const stats = [
    {
      label: "Total Inventory Value",
      value: formatZARFull(totalInventoryValueZAR),
      subtext: `${inventoryData.length} SKUs in stock`,
      icon: DollarSign,
      color: "bg-blue-600",
      link: "/valuation-report",
      trend: null,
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
      trend: null,
      trendUp: true,
    },
    {
      label: "Revenue This Month",
      value: formatZARFull(monthlyRevenueTotal),
      subtext: "Delivered orders (ZAR)",
      icon: TrendingUp,
      color: "bg-emerald-600",
      link: "/invoices",
      trend: null,
      trendUp: true,
    },
  ];

  const categoryData = inventoryData
    .reduce(
      (acc, item) => {
        const existing = acc.find(
          (category) =>
            category.name === item.category
        );

        if (existing) {
          existing.value += item.totalValue;
        } else {
          acc.push({
            name: item.category,
            value: item.totalValue,
          });
        }

        return acc;
      },
      [] as {
        name: string;
        value: number;
      }[]
    )
    .sort((a, b) => b.value - a.value);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5)
    .map((order) => ({
      id: order.id,
      hospital: order.hospital?.name ?? "Unknown Hospital",
      orderNumber: order.orderNumber,
      items: "—",
      status: formatOrderStatus(
        String(order.status)
      ),
      totalAmount: order.total ?? 0,
    }));

  const lowStockProducts = inventoryData
    .filter(
      (item) =>
        item.status === "Low Stock" ||
        item.status === "Out of Stock"
    )
    .slice(0, 4);

  const statusIcon = (status: string) => {
    switch (status) {
      case "Delivered":
        return (
          <CheckCircle2
            size={14}
            className="text-emerald-600"
          />
        );

      case "Shipped":
        return (
          <Truck
            size={14}
            className="text-blue-600"
          />
        );

      case "Processing":
        return (
          <Clock
            size={14}
            className="text-amber-600"
          />
        );

      case "Cancelled":
        return (
          <XCircle
            size={14}
            className="text-red-500"
          />
        );

      default:
        return (
          <Clock
            size={14}
            className="text-slate-400"
          />
        );
    }
  };

  const statusBadge = (status: string) => {
    const classes: Record<string, string> = {
      Delivered:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
      Shipped:
        "bg-blue-50 text-blue-700 border-blue-200",
      Processing:
        "bg-amber-50 text-amber-700 border-amber-200",
      Pending:
        "bg-slate-50 text-slate-600 border-slate-200",
      Cancelled:
        "bg-red-50 text-red-700 border-red-200",
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${
          classes[status] ||
          "bg-slate-100 text-slate-600 border-slate-200"
        }`}
      >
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
