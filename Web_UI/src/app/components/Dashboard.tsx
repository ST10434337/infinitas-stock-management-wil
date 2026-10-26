import { useEffect } from "react";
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
import { canAccess, useRole } from "../access";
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
    case "CONFIRMED":
      return "Confirmed";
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
  // Every role sees the Dashboard, but only the parts for pages it can open
  const role = useRole();
  const showOrders = canAccess("/orders", role);
  const showValues = canAccess("/valuation-report", role);

  const {
    data: inventoryQueryData,
    isLoading: isInventoryLoading,
    error: inventoryError,
  } = useListInventory();
  // Orders are never loaded for a role the server would refuse them to
  const {
    data: ordersQueryData,
    isLoading: isOrdersLoading,
    error: ordersError,
  } = useListOrders({ enabled: showOrders });

  // The page shows a short message, so the real errors are logged
  useEffect(() => {
    if (inventoryError) console.error("Failed to load inventory:", inventoryError);
  }, [inventoryError]);

  useEffect(() => {
    if (ordersError) console.error("Failed to load orders:", ordersError);
  }, [ordersError]);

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
      const product = inventory.batch.product;
      const productId = product.id;
      // Unusable stock only adds its product with nothing usable, so a product whose stock has all expired still shows as out of stock
      const quantity = isBatchUsable(inventory.batch)
        ? inventory.quantity ?? 0
        : 0;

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
          // Products with no category, or a blank one, are grouped as Uncategorised, the same as the Valuation Report
          category: product.category?.trim() || "Uncategorised",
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
      // The same rule as the Valuation Report: only a product with a minimum stock can be low or out of stock
      status:
        item.minimumStock <= 0
          ? "In Stock"
          : item.quantity === 0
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

  // Orders not yet delivered or cancelled, the same as the Orders page
  const activeOrders = orders.filter(
    (order) =>
      String(order.status) === "PENDING" ||
      String(order.status) === "CONFIRMED" ||
      String(order.status) === "SHIPPED"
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
        date,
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

  // The chart's first and last months, e.g. "Apr – Sept 2026", or "Oct 2025 – Mar 2026" across two years
  const firstMonth = monthlyRevenue[0];
  const lastMonth = monthlyRevenue[monthlyRevenue.length - 1];
  const revenueMonths =
    firstMonth.date.getFullYear() === lastMonth.date.getFullYear()
      ? `${firstMonth.month} – ${lastMonth.month} ${lastMonth.date.getFullYear()}`
      : `${firstMonth.month} ${firstMonth.date.getFullYear()} – ${lastMonth.month} ${lastMonth.date.getFullYear()}`;

  // Each batch's stock added up across its locations
  // TODO: Key batches by batch.id once the ListInventory change is deployed from main, since batch numbers can repeat
  const batchStock = Array.from(
    inventoryRows
      .reduce((batches, inventory) => {
        const id = `${inventory.batch.product.id}-${inventory.batch.batchNumber}`;
        const existing = batches.get(id);

        if (existing) {
          existing.quantity += inventory.quantity ?? 0;
        } else {
          batches.set(id, {
            id,
            name: inventory.batch.product.name,
            unit: inventory.batch.product.unit ?? "",
            batch: inventory.batch,
            quantity: inventory.quantity ?? 0,
          });
        }

        return batches;
      }, new Map<
        string,
        {
          id: string;
          name: string;
          unit: string;
          batch: ListInventoryData["inventories"][number]["batch"];
          quantity: number;
        }
      >())
      .values()
  );

  // Days are counted between calendar dates, from the start of today
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Expiry dates have no time, so they're read as a local date rather than UTC midnight
  const localDate = (value: string) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  // Usable batches with stock left that expire within 180 days, from today onwards, soonest first
  const expiringItems = batchStock
    .filter(
      (item) =>
        item.quantity > 0 &&
        Boolean(item.batch.expiryDate) &&
        isBatchUsable(item.batch)
    )
    .map((item) => {
      const expiry = localDate(item.batch.expiryDate!);

      return {
        ...item,
        expiry,
        daysLeft: Math.round(
          (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        ),
      };
    })
    .filter((item) => item.daysLeft <= 180)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  // Expired stock that is still held, longest expired first, which stays out of the value and usable stock
  // A batch is expired when it's marked EXPIRED, or still marked AVAILABLE after its expiry date
  const expiredItems = batchStock
    .filter((item) => {
      const status = String(item.batch.status);

      return (
        item.quantity > 0 &&
        !isBatchUsable(item.batch) &&
        (status === "EXPIRED" || status === "AVAILABLE")
      );
    })
    .map((item) => {
      const expiry = item.batch.expiryDate
        ? localDate(item.batch.expiryDate)
        : null;

      return {
        ...item,
        // A batch marked EXPIRED before its date has passed has no expiry date to show
        expiredOn: expiry && expiry < today ? expiry : null,
      };
    })
    .sort(
      (a, b) =>
        (a.expiredOn?.getTime() ?? Number.MAX_SAFE_INTEGER) -
        (b.expiredOn?.getTime() ?? Number.MAX_SAFE_INTEGER)
    );

  const stats = [
    {
      label: "Total Inventory Value",
      // A failed load shows — rather than figures that look real
      value: inventoryError ? "—" : formatZARFull(totalInventoryValueZAR),
      // Only products with usable stock left count as in stock
      subtext: `${inventoryError ? "—" : inventoryData.filter((item) => item.quantity > 0).length} SKUs in stock`,
      icon: DollarSign,
      color: "bg-blue-600",
      link: "/valuation-report",
      trend: null,
      trendUp: true,
      visible: showValues,
    },
    {
      label: "Low Stock Alerts",
      value: inventoryError ? "—" : lowStockItems.toString(),
      subtext: "Items requiring reorder",
      icon: AlertTriangle,
      color: "bg-amber-500",
      link: "/inventory",
      trend: null,
      trendUp: false,
      visible: true,
    },
    {
      label: "Active Orders",
      value: ordersError ? "—" : activeOrders.toString(),
      subtext: "Pending, confirmed & shipped",
      icon: ShoppingCart,
      color: "bg-indigo-600",
      link: "/orders",
      trend: null,
      trendUp: true,
      visible: showOrders,
    },
    {
      label: "Revenue This Month",
      value: ordersError ? "—" : formatZARFull(monthlyRevenueTotal),
      subtext: "Delivered orders (ZAR)",
      icon: TrendingUp,
      color: "bg-emerald-600",
      // The figure comes from delivered orders, so it links to them rather than to invoices
      link: "/orders",
      trend: null,
      trendUp: true,
      visible: showOrders,
    },
  ].filter((stat) => stat.visible);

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
    // A value chart has nothing to show for a category worth R 0
    .filter((category) => category.value > 0)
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

      case "Confirmed":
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
      Confirmed:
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
  const header = (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Operations Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Infinitas Health Supply Management — {new Date().toLocaleDateString("en-ZA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>
      <div className="flex gap-2">
        {canAccess("/inventory/add", role) && (
          <Link
            to="/inventory/add"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            Add Inventory
          </Link>
        )}
        {canAccess("/orders/create", role) && (
          <Link
            to="/orders/create"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-blue-50/40 transition-colors"
          >
            New Order
          </Link>
        )}
      </div>
    </div>
  );

  // Until both lists have loaded, the figures would show as zero, so only the header is shown
  if (isInventoryLoading || isOrdersLoading) {
    return (
      <div className="p-6 space-y-6" style={{ background: "var(--ih-bg)" }}>
        {header}
        <div className="flex items-center justify-center min-h-[400px] text-sm text-slate-500">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" style={{ background: "var(--ih-bg)" }}>
      {/* Page Header */}
      {header}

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

      {/* Charts Row, for roles that can see orders or stock values */}
      {(showOrders || showValues) && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Revenue Chart */}
        {showOrders && (
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-50 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Monthly Revenue</h3>
              <p className="text-xs text-slate-500 mt-0.5">Delivered order revenue in ZAR ({revenueMonths})</p>
            </div>
          </div>
          {/* A failed load would draw empty bars, so the message is shown instead */}
          {ordersError ? (
            <div className="flex items-center justify-center h-[200px] text-sm text-red-600">
              Could not load orders.
            </div>
          ) : (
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
          )}
        </div>
        )}

        {/* Inventory by Category Pie */}
        {showValues && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Inventory by Category</h3>
            <p className="text-xs text-slate-500 mt-0.5">Value distribution (ZAR)</p>
          </div>
          {/* A failed load would draw an empty chart, so the message is shown instead */}
          {inventoryError ? (
            <div className="flex items-center justify-center h-[200px] text-sm text-red-600">
              Could not load inventory.
            </div>
          ) : (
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
          )}
          <div className="space-y-1 mt-2">
            {categoryData.slice(0, 4).map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i] }} />
                <span className="text-xs text-slate-600 truncate flex-1">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
      )}

      {/* Tables Row, where the stock alerts fill the row when there are no orders to show */}
      <div className={`grid grid-cols-1 ${showOrders ? "lg:grid-cols-2" : ""} gap-4`}>
        {/* Recent Orders */}
        {showOrders && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Orders</h3>
            <Link to="/orders" className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {/* The list is empty after a failed load too, so it says so rather than claiming there are none */}
            {ordersError && (
              <div className="px-5 py-10 text-center text-sm text-red-600">Could not load orders.</div>
            )}
            {!ordersError && recentOrders.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-slate-400">No recent orders.</div>
            )}
            {recentOrders.map((order) => (
              <div key={order.id} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{order.hospital}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{order.orderNumber}</p>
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
        )}

        {/* Low Stock & Expiry Alerts */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Stock & Expiry Alerts</h3>
            <Link to="/inventory" className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {/* The lists are empty after a failed load too, so it says so rather than claiming there are none */}
            {inventoryError && (
              <div className="px-5 py-10 text-center text-sm text-red-600">Could not load inventory.</div>
            )}
            {!inventoryError && lowStockProducts.length === 0 && expiredItems.length === 0 && expiringItems.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-slate-400">No stock or expiry alerts.</div>
            )}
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
            {expiredItems.slice(0, 2).map((item) => (
              <div key={`expired-${item.id}`} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <CalendarX size={12} className="text-red-500 flex-shrink-0" />
                      <p className="text-sm font-medium text-slate-900 leading-tight truncate">{item.name}</p>
                    </div>
                    <p className="text-xs text-red-600 mt-0.5 font-medium">
                      Expired
                      {item.expiredOn ? ` on ${item.expiredOn.toLocaleDateString("en-ZA")}` : ""}
                      {` · ${item.quantity} ${item.unit} held`}
                    </p>
                  </div>
                  <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full border bg-red-50 text-red-700 border-red-200">
                    Expired
                  </span>
                </div>
              </div>
            ))}
            {expiringItems.slice(0, 2).map((item) => {
              return (
                <div key={`exp-${item.id}`} className="px-5 py-3 hover:bg-blue-50/40 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <CalendarX size={12} className="text-amber-500 flex-shrink-0" />
                        <p className="text-sm font-medium text-slate-900 leading-tight truncate">{item.name}</p>
                      </div>
                      <p className="text-xs text-amber-600 mt-0.5 font-medium">
                        {item.daysLeft === 0
                          ? "Expires today"
                          : `Expires in ${item.daysLeft} ${item.daysLeft === 1 ? "day" : "days"}`}{" "}
                        ({item.expiry.toLocaleDateString("en-ZA")})
                      </p>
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
