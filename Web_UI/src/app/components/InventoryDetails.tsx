import { Link, useParams } from "react-router";
import { can, canAccess, PERMISSIONS, useRole } from "../access";
import { useQueryClient } from "@tanstack/react-query";
import { listProducts, listProductsRef } from "@dataconnect/generated";
import { QueryFetchPolicy } from "firebase/data-connect";
import EditInventoryDialog from "./EditInventoryDialog";
import {
  ArrowLeft,
  Package,
  Edit,
  MapPin,
  Calendar,
  DollarSign,
  AlertTriangle,
  Building2,
  Barcode,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { useListProducts } from "@dataconnect/generated/react";
import type { ListProductsData } from "@dataconnect/generated";
import { useState, type ReactNode } from "react";

function InfoField({
  label,
  value,
  mono = false,
  icon,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
        {label}
      </p>

      <div
        className={`text-sm text-slate-900 flex items-center gap-1.5 ${
          mono ? "font-mono" : ""
        }`}
      >
        {icon}
        <span>{value}</span>
      </div>
    </div>
  );
}

export default function InventoryDetails() {
  // Create Order is only offered to roles that can create orders
  const role = useRole();
  const canEdit = can(PERMISSIONS.addInventory, role);
  const [editing, setEditing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState("");
  const queryClient = useQueryClient();

  async function refreshInventory() {
    try {
      const result = await listProducts({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [listProductsRef.operationName] }, result.data);
      await queryClient.invalidateQueries({ queryKey: ["ListInventory"] });
      setRefreshMessage("");
    } catch {
      setRefreshMessage("Inventory saved, but the latest details could not be refreshed. Reload the page to see the changes.");
    }
  }

  const { id } = useParams();

  const {
    data: queryData,
    isLoading,
    error,
  } = useListProducts();

  const products: ListProductsData["products"] =
    queryData?.products ?? [];

  const product = products.find(
    (product) => product.id === id
  );

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading inventory details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load inventory details.
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-6 text-slate-500">
        Inventory item not found.
      </div>
    );
  }
  const batches = product.productBatches ?? [];

  const totalQuantity = batches.reduce(
    (total, batch) =>
      total +
      (batch.inventory ?? []).reduce(
        (batchTotal, inventory) =>
          batchTotal + (inventory.quantity ?? 0),
        0
      ),
    0
  );

  const minimumStock = product.minimumStock ?? 0;

  const totalValue = batches.reduce(
    (total, batch) => {
      const batchQuantity = (batch.inventory ?? []).reduce(
        (batchTotal, inventory) =>
          batchTotal + (inventory.quantity ?? 0),
        0
      );

      const unitPrice =
        batch.landedCost ??
        batch.purchasePrice ??
        0;

      return total + batchQuantity * unitPrice;
    },
    0
  );

  const primaryBatch = batches[0];

  const primaryQuantity = primaryBatch
    ? (primaryBatch.inventory ?? []).reduce(
        (total, inventory) =>
          total + (inventory.quantity ?? 0),
        0
      )
    : 0;

  const primaryUnitPrice =
    primaryBatch?.landedCost ??
    primaryBatch?.purchasePrice ??
    0;

  const primaryLocation =
    primaryBatch?.inventory?.[0]?.location?.name ??
    "No location assigned";

  const expiryDate = primaryBatch?.expiryDate;

  const daysToExpiry = expiryDate
    ? Math.ceil(
        (new Date(expiryDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const status =
    totalQuantity === 0
      ? "Out of Stock"
      : totalQuantity <= minimumStock
        ? "Low Stock"
        : "In Stock";

  const stockPercent =
    minimumStock > 0
      ? Math.min(
          100,
          Math.round(
            (totalQuantity / minimumStock) * 100
          )
        )
      : totalQuantity > 0
        ? 100
        : 0;

  const statusColor: Record<string, string> = {
    "In Stock":
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Low Stock":
      "bg-amber-50 text-amber-700 border-amber-200",
    "Out of Stock":
      "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div
      className="p-6 space-y-5"
      style={{ background: "var(--ih-bg)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/inventory"
            className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm text-slate-500">
                SKU: {product.sku}
              </span>

              <span className="text-slate-300">·</span>

              <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                NAPPI: {product.nappiCode}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to="/traceability"
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-300 text-slate-700 bg-white rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Package size={15} />
            Trace Batch
          </Link>

          {canEdit && <button
            onClick={() => { setRefreshMessage(""); setEditing(true); }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Edit size={15} />
            Edit Item
          </button>}
        </div>
      </div>

      {refreshMessage && <p role="alert" className="p-3 rounded-lg bg-amber-50 text-amber-900 text-sm">{refreshMessage}</p>}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Product Information */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Package
                size={16}
                className="text-slate-400"
              />
              <h3 className="text-sm font-semibold text-slate-900">
                Product Information
              </h3>
            </div>

            <div className="p-5 grid grid-cols-2 gap-5">
              <InfoField
                label="Product Name"
                value={product.name}
              />

              <InfoField
                label="Category"
                value={product.category}
              />

              <InfoField
                label="Manufacturer"
                value={product.manufacturer?.name ?? "—"}
              />

              <InfoField
                label="Country of Origin"
                value={product.manufacturer?.country ?? "—"}
              />

              <InfoField
                label="SKU"
                value={product.sku}
                mono
              />

              <InfoField
                label="NAPPI Code"
                value={product.nappiCode}
                mono
              />

              <InfoField
                label="Barcode"
                value={
                  <span className="flex items-center gap-2">
                    <Barcode
                      size={16}
                      className="text-slate-400"
                    />
                    {product.gtin ?? "—"}
                  </span>
                }
                mono
              />

              <InfoField
                label="Lot / Batch Number"
                value={
                  primaryBatch?.lotNumber ??
                  primaryBatch?.batchNumber ??
                  "—"
                }
                mono
              />
            </div>
          </div>

          {/* Inventory Details */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <MapPin
                size={16}
                className="text-slate-400"
              />
              <h3 className="text-sm font-semibold text-slate-900">
                Inventory Details
              </h3>
            </div>

            <div className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-5">
                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Current Stock
                  </p>
                  <p className="text-2xl font-bold text-slate-900">
                    {totalQuantity.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {product.unit}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Reorder Level
                  </p>
                  <p className="text-2xl font-bold text-slate-900">
                    {minimumStock.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {product.unit}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Unit Price
                  </p>
                  <p className="text-2xl font-bold text-slate-900">
                    R {primaryUnitPrice.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Landed cost
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Total Value
                  </p>
                  <p className="text-2xl font-bold text-slate-900">
                    R{" "}
                    {totalValue.toLocaleString("en-ZA", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </p>
                  <p className="text-xs text-slate-500">
                    ZAR
                  </p>
                </div>
              </div>

              {/* Stock level bar */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-semibold text-slate-600">
                    Stock Level
                  </p>

                  <p className="text-xs text-slate-500">
                    {stockPercent}% of target
                  </p>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full transition-all ${
                      stockPercent > 50
                        ? "bg-emerald-500"
                        : stockPercent > 20
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                    style={{
                      width: `${Math.max(
                        2,
                        stockPercent
                      )}%`,
                    }}
                  />
                </div>

                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>0</span>
                  <span>
                    Reorder: {minimumStock}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <InfoField
                  label="Storage Location"
                  value={primaryLocation}
                  icon={<MapPin size={12} />}
                />

                <InfoField
                  label="Expiry Date"
                  value={
                    expiryDate ? (
                      <span
                        className={
                          daysToExpiry !== null &&
                          daysToExpiry <= 90
                            ? "text-amber-700 font-semibold"
                            : ""
                        }
                      >
                        {new Date(
                          expiryDate
                        ).toLocaleDateString("en-ZA")}

                        {daysToExpiry !== null &&
                          daysToExpiry <= 90 &&
                          daysToExpiry > 0 &&
                          ` (${daysToExpiry} days)`}

                        {daysToExpiry !== null &&
                          daysToExpiry <= 0 &&
                          " (Expired)"}
                      </span>
                    ) : (
                      "—"
                    )
                  }
                  icon={<Calendar size={12} />}
                />
              </div>
            </div>
          </div>

          {/* Batch Information */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Truck
                size={16}
                className="text-slate-400"
              />

              <h3 className="text-sm font-semibold text-slate-900">
                Batch Information
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {batches.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">
                  No batch information available.
                </div>
              ) : (
                batches.map((batch) => {
                  const batchQuantity =
                    (batch.inventory ?? []).reduce(
                      (total, inventory) =>
                        total +
                        (inventory.quantity ?? 0),
                      0
                    );

                  return (
                    <div
                      key={batch.id}
                      className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4"
                    >
                      <InfoField
                        label="Batch Number"
                        value={batch.batchNumber}
                        mono
                      />

                      <InfoField
                        label="Lot Number"
                        value={batch.lotNumber ?? "—"}
                        mono
                      />

                      <InfoField
                        label="Serial Number"
                        value={batch.serialNumber?.trim() || "Not recorded"}
                        mono
                      />

                      <InfoField
                        label="Quantity"
                        value={`${batchQuantity.toLocaleString()} ${product.unit}`}
                      />

                      <InfoField
                        label="Status"
                        value={batch.status}
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Current Status
            </h4>

            <span
              className={`px-3 py-1.5 text-sm font-semibold rounded-full border ${
                statusColor[status] ??
                "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {status}
            </span>

            {(status === "Low Stock" ||
              status === "Out of Stock") && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    size={14}
                    className="text-amber-600 flex-shrink-0 mt-0.5"
                  />

                  <p className="text-xs text-amber-800">
                    Stock is{" "}
                    {status === "Out of Stock"
                      ? "depleted"
                      : "below reorder level"}
                    . Consider placing a purchase order.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Quick Actions
            </h4>

            <div className="space-y-2">
              <button
                className="w-full py-2.5 px-4 text-sm font-medium text-white rounded-lg transition-colors"
                style={{
                  background: "var(--ih-blue)",
                }}
              >
                Adjust Quantity
              </button>

              <Link
                to="/traceability"
                className="block w-full py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-center"
              >
                View Traceability
              </Link>

              {canAccess("/orders/create", role) && (
                <Link
                  to="/orders/create"
                  className="block w-full py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-center"
                >
                  Create Order
                </Link>
              )}

            </div>
          </div>

          {/* Key Information */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Key Information
            </h4>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">
                  Lot Number
                </span>

                <span className="text-xs font-mono font-medium text-slate-900">
                  {primaryBatch?.lotNumber ?? "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-xs text-slate-500">
                  Origin
                </span>

                <span className="text-xs font-medium text-slate-900">
                  {product.manufacturer?.country ?? "—"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-xs text-slate-500">
                  Location
                </span>

                <span className="text-xs font-medium text-slate-900 text-right max-w-32">
                  {primaryLocation}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-xs text-slate-500">
                  Days to Expiry
                </span>

                <span
                  className={`text-xs font-semibold ${
                    daysToExpiry === null
                      ? "text-slate-500"
                      : daysToExpiry <= 0
                        ? "text-red-600"
                        : daysToExpiry <= 90
                          ? "text-amber-600"
                          : "text-emerald-700"
                  }`}
                >
                  {daysToExpiry === null
                    ? "—"
                    : daysToExpiry > 0
                      ? `${daysToExpiry} days`
                      : "Expired"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {editing && canEdit && <EditInventoryDialog product={product} onClose={() => setEditing(false)} onSaved={refreshInventory} />}
    </div>
  );
}
