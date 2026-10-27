import { useState } from "react";
import { Link } from "react-router";
import { canAccess, useRole } from "../access";
import {
  Search,
  Plus,
  ScanBarcode,
  Filter,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import {
  useListProducts,
} from "@dataconnect/generated/react";
import type {
  ListProductsData,
} from "@dataconnect/generated";

type SortKey =
  | "name"
  | "quantity"
  | "unitPriceZAR"
  | "expiryDate";

type SortDir = "asc" | "desc";

type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  nappiCode: string | null | undefined;
  category: string | null | undefined;
  manufacturer: string;
  lotNumber: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  unitPriceZAR: number;
  expiryDate: string | null | undefined;
  status: "In Stock" | "Low Stock" | "Out of Stock" | "Expired";
};

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "In Stock": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Low Stock": "bg-amber-50 text-amber-700 border-amber-200",
    "Out of Stock": "bg-red-50 text-red-700 border-red-200",
    Expired: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`px-2 py-0.5 text-xs font-medium rounded-full border ${
        map[status] ??
        "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
}

export default function InventoryList() {
  // Scan Barcode and Add Item are only offered to roles that can open those pages
  const role = useRole();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortKey, setSortKey] =
    useState<SortKey>("name");
  const [sortDir, setSortDir] =
    useState<SortDir>("asc");

  const {
    data: queryData,
    isLoading,
    error,
  } = useListProducts();

  const products: ListProductsData["products"] =
    queryData?.products ?? [];

  const inventoryData: InventoryItem[] = products.map(
    (product) => {
      const batches = product?.productBatches ?? [];

      const quantity = batches.reduce(
        (total, batch) =>
          total +
          (batch?.inventory ?? []).reduce(
            (batchTotal, inventory) =>
              batchTotal +
              (inventory?.quantity ?? 0),
            0
          ),
        0
      );

      const primaryBatch = batches[0];

      const expiryDate = primaryBatch?.expiryDate;

      const isExpired =
        expiryDate !== null &&
        expiryDate !== undefined &&
        !isNaN(new Date(expiryDate).getTime()) &&
        new Date(expiryDate).getTime() < Date.now();

      const status: InventoryItem["status"] =
        isExpired
          ? "Expired"
          : quantity === 0
            ? "Out of Stock"
            : quantity <= (product?.minimumStock ?? 0)
              ? "Low Stock"
              : "In Stock";

      return {
        id: product?.id ?? "",
        name: product?.name ?? "Unknown Product",
        sku: product?.sku ?? "—",
        nappiCode: product?.nappiCode,
        category: product?.category,
        manufacturer:
          product?.manufacturer?.name ?? "Unknown",
        lotNumber:
          primaryBatch?.lotNumber ??
          primaryBatch?.batchNumber ??
          "—",
        quantity,
        unit: product?.unit ?? "—",
        reorderLevel: product?.minimumStock ?? 0,
        unitPriceZAR:
          primaryBatch?.landedCost ??
          primaryBatch?.purchasePrice ??
          0,
        expiryDate,
        status,
      };
    }
  );

  const categories = Array.from(
    new Set(
      inventoryData
        .map((item) => item.category)
        .filter(
          (category): category is string =>
            Boolean(category)
        )
    )
  );

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(
        sortDir === "asc" ? "desc" : "asc"
      );
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };
    const lowStockCount = inventoryData.filter(
    (item) =>
      item.status === "Low Stock" ||
      item.status === "Out of Stock"
  ).length;

  const filteredData = inventoryData
    .filter((item) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(search) ||
        item.sku.toLowerCase().includes(search) ||
        (item.nappiCode ?? "")
          .toLowerCase()
          .includes(search) ||
        item.lotNumber.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        item.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    })
    .sort((a, b) => {
      const direction =
        sortDir === "asc" ? 1 : -1;

      switch (sortKey) {
        case "name":
          return (
            a.name.localeCompare(b.name) *
            direction
          );

        case "quantity":
          return (
            (a.quantity - b.quantity) *
            direction
          );

        case "unitPriceZAR":
          return (
            (a.unitPriceZAR - b.unitPriceZAR) *
            direction
          );

        case "expiryDate": {
          const aTime = a.expiryDate
            ? new Date(a.expiryDate).getTime()
            : Number.MAX_SAFE_INTEGER;

          const bTime = b.expiryDate
            ? new Date(b.expiryDate).getTime()
            : Number.MAX_SAFE_INTEGER;

          return (
            (aTime - bTime) * direction
          );
        }

        default:
          return 0;
      }
    });

  const expiryWarning = (
    expiryDate: string | null | undefined
  ) => {
    if (!expiryDate) {
      return (
        <span className="text-xs text-slate-400">
          —
        </span>
      );
    }

    const expiry = new Date(expiryDate);

    const daysUntilExpiry = Math.ceil(
      (expiry.getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiry < 0) {
      return (
        <div>
          <p className="text-xs font-medium text-red-600">
            Expired
          </p>

          <p className="text-xs text-slate-400">
            {expiry.toLocaleDateString("en-ZA")}
          </p>
        </div>
      );
    }

    if (daysUntilExpiry <= 90) {
      return (
        <div>
          <p className="text-xs font-medium text-amber-600">
            {daysUntilExpiry} days
          </p>

          <p className="text-xs text-slate-400">
            {expiry.toLocaleDateString("en-ZA")}
          </p>
        </div>
      );
    }

    return (
      <div>
        <p className="text-xs font-medium text-slate-700">
          {expiry.toLocaleDateString("en-ZA")}
        </p>
      </div>
    );
  };

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) {
      return (
        <ChevronUp
          size={12}
          className="text-slate-300"
        />
      );
    }

    return sortDir === "asc" ? (
      <ChevronUp size={12} />
    ) : (
      <ChevronDown size={12} />
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading inventory...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load inventory.
      </div>
    );
  }

  return (
    <div
      className="p-6 space-y-5"
      style={{ background: "var(--ih-bg)" }}
    >
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Inventory Management
          </h1>

          <p className="text-sm text-slate-500 mt-0.5">
            Manage medical supplies, equipment and batch records
          </p>
        </div>

        <div className="flex gap-2">
          {canAccess("/inventory/scan", role) && (
            <Link
              to="/inventory/scan"
              className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors bg-white"
            >
              <ScanBarcode size={16} />
              Scan Barcode
            </Link>
          )}

          {canAccess("/inventory/add", role) && (
            <Link
              to="/inventory/add"
              className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
              style={{ background: "var(--ih-blue)" }}
            >
              <Plus size={16} />
              Add Item
            </Link>
          )}
        </div>
      </div>

      {/* Alert Banner */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertTriangle
            size={16}
            className="text-amber-600 flex-shrink-0"
          />

          <p className="text-sm text-amber-800 flex-1">
            <span className="font-semibold">
              {lowStockCount} items
            </span>{" "}
            are at low stock or out of stock — action required
          </p>

          <button
            onClick={() =>
              setStatusFilter("Low Stock")
            }
            className="flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-900"
          >
            Filter
            <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filters */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />

            <input
              type="text"
              placeholder="Search by name, SKU, NAPPI code, lot number…"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 placeholder-slate-400 bg-slate-50"
            />
          </div>

          <div className="flex gap-2">
            <div className="relative">
              <Filter
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                className="pl-8 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
              >
                <option value="All">
                  All Status
                </option>
                <option value="In Stock">
                  In Stock
                </option>
                <option value="Low Stock">
                  Low Stock
                </option>
                <option value="Out of Stock">
                  Out of Stock
                </option>
                <option value="Expired">
                  Expired
                </option>
              </select>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">
                All Categories
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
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
                    onClick={() =>
                      handleSort("name")
                    }
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Product
                    <SortIcon k="name" />
                  </button>
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  NAPPI Code
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Category
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Lot / Batch
                </th>

                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() =>
                      handleSort("quantity")
                    }
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Qty
                    <SortIcon k="quantity" />
                  </button>
                </th>

                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() =>
                      handleSort("unitPriceZAR")
                    }
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Unit Price (ZAR)
                    <SortIcon k="unitPriceZAR" />
                  </button>
                </th>

                <th className="px-4 py-3 text-left">
                  <button
                    onClick={() =>
                      handleSort("expiryDate")
                    }
                    className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700"
                  >
                    Expiry
                    <SortIcon k="expiryDate" />
                  </button>
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-12 text-center text-slate-400 text-sm"
                  >
                    No inventory items match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="text-sm font-medium text-slate-900 leading-tight">
                          {item.name}
                        </p>

                        <p className="text-xs text-slate-400 mt-0.5">
                          {item.sku} ·{" "}
                          {item.manufacturer}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {item.nappiCode ?? "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {item.category ?? "—"}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs text-slate-600">
                        {item.lotNumber}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-baseline gap-1">
                        <span
                          className={`text-sm font-semibold ${
                            item.quantity === 0
                              ? "text-red-600"
                              : item.quantity <=
                                  item.reorderLevel
                                ? "text-amber-700"
                                : "text-slate-900"
                          }`}
                        >
                          {item.quantity.toLocaleString()}
                        </span>

                        <span className="text-xs text-slate-400">
                          {item.unit}
                        </span>
                      </div>

                      {item.quantity <=
                        item.reorderLevel &&
                        item.quantity > 0 && (
                          <p className="text-xs text-amber-600">
                            Below reorder (
                            {item.reorderLevel})
                          </p>
                        )}
                    </td>

                    <td className="px-4 py-3.5 text-sm font-medium text-slate-900">
                      R{" "}
                      {item.unitPriceZAR.toFixed(2)}
                    </td>

                    <td className="px-4 py-3.5">
                      {expiryWarning(
                        item.expiryDate
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={item.status}
                      />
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
            Showing{" "}
            <span className="font-medium text-slate-700">
              {filteredData.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-slate-700">
              {inventoryData.length}
            </span>{" "}
            items
          </p>

          <div className="flex gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              {
                inventoryData.filter(
                  (item) =>
                    item.status === "In Stock"
                ).length
              }{" "}
              In Stock
            </span>

            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              {
                inventoryData.filter(
                  (item) =>
                    item.status === "Low Stock"
                ).length
              }{" "}
              Low Stock
            </span>

            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              {
                inventoryData.filter(
                  (item) =>
                    item.status === "Out of Stock"
                ).length
              }{" "}
              Out of Stock
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}