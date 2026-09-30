import { useMemo } from "react";
import {
  Package,
  DollarSign,
  Boxes,
  AlertTriangle,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { useListInventory } from "@dataconnect/generated/react";
import { isBatchUsable } from "../../services/stockService";

const fmt = (value: number) =>
  `R ${value.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Available",
  EXPIRED: "Expired",
  RECALLED: "Recalled",
  RESERVED: "Reserved",
  DISPATCHED: "Dispatched",
};

// The Status column's wording, where a batch's own status wins and only an AVAILABLE batch past its expiry date shows as Expired
const statusLabel = (status: string, usable: boolean) => {
  if (!usable && status === "AVAILABLE") return "Expired";
  return STATUS_LABELS[status] ?? status;
};

export default function InventoryReport() {
  const { data, isLoading, error } = useListInventory();

  const report = useMemo(() => {
    const inventory = data?.inventories ?? [];

    // Records with no stock left are left out, so they don't show as empty rows or add to the record counts
    const records = inventory
      .filter((item) => item.quantity > 0)
      .map((item) => {
        const product = item.batch.product;

        const quantity = item.quantity ?? 0;
        // Only usable stock has a value, the same as on the Dashboard, so expired, recalled, dispatched and reserved stock is worth R 0
        const usable = isBatchUsable(item.batch);
        // Stock added through Add Inventory has no landed cost, so use its purchase price instead
        // This assumes the purchase price was entered in rand, since nothing converts it yet
        const unitCost = Number(
          item.batch.landedCost ?? item.batch.purchasePrice ?? 0,
        );

        return {
          // An inventory record is keyed by its batch and location, since batch numbers and location names can repeat
          id: `${item.batch.id}-${item.location.id}`,
          name: product.name ?? "Unnamed Product",
          sku: product.sku ?? "—",
          // Products with no category, or a blank one, are grouped and shown as Uncategorised
          category: product.category?.trim() || "Uncategorised",
          unit: product.unit ?? "Units",
          quantity,
          usable,
          unitValue: unitCost,
          totalValue: usable ? quantity * unitCost : 0,
          batchNumber: item.batch.batchNumber ?? "—",
          location: item.location.name ?? "Unknown Location",
          status: statusLabel(item.batch.status, usable),
        };
      });

    // The cards and the top 5 only count the valued stock
    const items = records.filter((record) => record.usable);

    // The details table lists the valued stock first, then the unusable stock that is still held
    const detailItems = [
      ...items,
      ...records.filter((record) => !record.usable),
    ];

    const totalValue = items.reduce(
      (sum, item) => sum + item.totalValue,
      0,
    );

    const totalQuantity = items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    // Low stock is per product, from its usable stock at every location and in every batch
    // Every record is read here, so a product whose stock has all expired or run out still counts as low
    const productStock = new Map<
      string,
      { usableQuantity: number; minimumStock: number }
    >();

    inventory.forEach((item) => {
      const product = item.batch.product;
      const current = productStock.get(product.id) ?? {
        usableQuantity: 0,
        minimumStock: product.minimumStock ?? 0,
      };

      if (isBatchUsable(item.batch)) {
        current.usableQuantity += item.quantity;
      }

      productStock.set(product.id, current);
    });

    // A product with no minimum stock is never low, even with nothing left
    const lowStockItems = Array.from(productStock.values()).filter(
      (stock) =>
        stock.minimumStock > 0 &&
        stock.usableQuantity <= stock.minimumStock,
    );

    const categoryMap = new Map<
      string,
      {
        quantity: number;
        value: number;
        itemCount: number;
      }
    >();

    // Unusable stock is still held, so it adds to its category's records and units, but at R 0
    records.forEach((item) => {
      const current = categoryMap.get(item.category) ?? {
        quantity: 0,
        value: 0,
        itemCount: 0,
      };

      current.quantity += item.quantity;
      current.value += item.totalValue;
      current.itemCount += 1;

      categoryMap.set(item.category, current);
    });

    const categories = Array.from(categoryMap.entries())
      .map(([name, values]) => ({
        name,
        ...values,
      }))
      .sort((a, b) => b.value - a.value);

    const topItems = [...items]
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);

    return {
      items: detailItems,
      totalValue,
      totalQuantity,
      lowStockItems,
      categories,
      topItems,
      totalRecords: items.length,
    };
  }, [data]);

  if (isLoading) {
    return (
      <div
        className="p-6 flex items-center justify-center min-h-[400px]"
        style={{ background: "var(--ih-bg)" }}
      >
        <div className="text-sm text-slate-500">
          Loading inventory report...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-6 flex items-center justify-center min-h-[400px]"
        style={{ background: "var(--ih-bg)" }}
      >
        <div className="text-sm text-red-600">
          Failed to load inventory report.
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Valuation Report
        </h1>

        <p className="text-sm text-slate-500 mt-0.5">
          Overview of current inventory quantities, valuation, and stock levels
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-blue-50">
              <DollarSign size={18} className="text-blue-600" />
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total Inventory Value
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-1">
            {fmt(report.totalValue)}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            Based on landed cost
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-indigo-50">
              <Boxes size={18} className="text-indigo-600" />
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total Quantity
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-1">
            {report.totalQuantity.toLocaleString("en-ZA")}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            Usable units in stock
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-amber-50">
              <AlertTriangle size={18} className="text-amber-600" />
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Low Stock Items
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-1">
            {report.lowStockItems.length}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            At or below minimum stock
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-lg bg-emerald-50">
              <Package size={18} className="text-emerald-600" />
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Inventory Records
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-1">
            {report.totalRecords}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            Valued records across all locations
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Inventory by Category */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 size={17} className="text-blue-600" />

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Inventory by Category
                </h2>

                <p className="text-xs text-slate-500 mt-0.5">
                  Current inventory value by product category
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {report.categories.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No inventory data available.
              </div>
            ) : (
              report.categories.map((category) => {
                const percentage =
                  report.totalValue > 0
                    ? (category.value / report.totalValue) * 100
                    : 0;

                return (
                  <div
                    key={category.name}
                    className="px-5 py-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {category.name}
                        </p>

                        <p className="text-xs text-slate-500 mt-0.5">
                          {category.itemCount} inventory records ·{" "}
                          {category.quantity.toLocaleString("en-ZA")} units
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-slate-900">
                        {fmt(category.value)}
                      </p>
                    </div>

                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Highest Value Inventory */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <TrendingUp size={17} className="text-emerald-600" />

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Highest Value Inventory
                </h2>

                <p className="text-xs text-slate-500 mt-0.5">
                  Top inventory records by total landed-cost value
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {report.topItems.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                No inventory data available.
              </div>
            ) : (
              report.topItems.map((item, index) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center gap-4"
                >
                  <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-500">
                    {index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {item.name}
                    </p>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.sku} · Batch {item.batchNumber}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">
                      {fmt(item.totalValue)}
                    </p>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.quantity.toLocaleString("en-ZA")} {item.unit}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Inventory Details */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">
            Inventory Details
          </h2>

          <p className="text-xs text-slate-500 mt-0.5">
            Current stock and valuation by inventory location
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Product
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Category
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Batch
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Location
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Quantity
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Unit Value
                </th>

                <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Total Value
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {report.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    No inventory records available.
                  </td>
                </tr>
              ) : (
                report.items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-slate-900">
                        {item.name}
                      </p>

                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.sku}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {item.category}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {item.batchNumber}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {item.location}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {item.status}
                    </td>

                    <td className="px-4 py-3.5 text-right text-sm text-slate-900">
                      {item.quantity.toLocaleString("en-ZA")}{" "}
                      {item.unit}
                    </td>

                    <td className="px-4 py-3.5 text-right text-sm text-slate-600">
                      {fmt(item.unitValue)}
                    </td>

                    <td className="px-5 py-3.5 text-right text-sm font-semibold text-slate-900">
                      {item.usable ? fmt(item.totalValue) : "Not valued"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}