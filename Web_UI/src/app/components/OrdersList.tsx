import { useState } from "react";
import { Link } from "react-router";
import { can, PERMISSIONS, useRole } from "../access";
import {
  Search,
  Plus,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Edit2,
  X,
  Save,
} from "lucide-react";
import { QueryFetchPolicy } from "firebase/data-connect";
import {
  useListOrders,
  useListSalesReps,
  useUpdateOrderDetails,
} from "@dataconnect/generated/react";
import type { ListOrdersData } from "@dataconnect/generated";
import { listOrders, OrderStatus as DataConnectOrderStatus } from "@dataconnect/generated";

type OrderStatus =
  | "Delivered"
  | "Shipped"
  | "Confirmed"
  | "Pending"
  | "Cancelled";

type Order = {
  id: string;
  orderNumber: string;
  hospital: string;
  date: string;
  status: OrderStatus;
  // The status, sales rep, delivery date and notes as the database has them, which the edit popup starts on
  rawStatus: DataConnectOrderStatus;
  salesRepUserId: string | null;
  deliveryDate: string | null;
  notes: string | null;
  totalAmount: number;
  salesRep: string;
};

function normalizeOrderStatus(
  status: ListOrdersData["orders"][number]["status"]
): OrderStatus {
  switch (status) {
    case "DELIVERED":
      return "Delivered";
    case "SHIPPED":
      return "Shipped";
    case "CONFIRMED":
      return "Confirmed";
    case "PENDING":
      return "Pending";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Pending";
  }
}

function StatusBadge({
  status,
}: {
  status: OrderStatus;
}) {
  const config: Record<
    OrderStatus,
    {
      class: string;
      icon: React.FC<{ size: number }>;
    }
  > = {
    Delivered: {
      class:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    Shipped: {
      class:
        "bg-blue-50 text-blue-700 border-blue-200",
      icon: Truck,
    },
    Confirmed: {
      class:
        "bg-amber-50 text-amber-700 border-amber-200",
      icon: Clock,
    },
    Pending: {
      class:
        "bg-slate-50 text-slate-600 border-slate-200",
      icon: Clock,
    },
    Cancelled: {
      class:
        "bg-red-50 text-red-700 border-red-200",
      icon: XCircle,
    },
  };

  const {
    class: cls,
    icon: Icon,
  } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${cls}`}
    >
      <Icon size={10} />
      {status}
    </span>
  );
}

const fmt = (v: number) =>
  v > 0
    ? `R ${v.toLocaleString("en-ZA", {
        minimumFractionDigits: 2,
      })}`
    : "—";

export default function OrdersList() {
  // Managers can look at orders, but only admins and sales reps create or edit them
  const canManage = can(PERMISSIONS.manageOrders, useRole());

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  // Edit Modal State
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<DataConnectOrderStatus>(DataConnectOrderStatus.PENDING);
  const [editRepId, setEditRepId] = useState("");
  const [editDeliveryDate, setEditDeliveryDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const {
    data: queryData,
    isLoading,
    error,
    refetch,
  } = useListOrders();

  // console.log("[DEBUG OrdersList] queryData:", queryData, "isLoading:", isLoading, "error:", error);

  // Users with the Sales Rep role, of whom only active ones can be picked
  const { data: salesRepsData } = useListSalesReps();
  const allSalesReps = salesRepsData?.users ?? [];
  const salesReps = allSalesReps.filter((rep) => rep.active);

  // The order's current rep stays offered once inactive, so saving without touching the rep keeps them
  const currentRep = allSalesReps.find((rep) => rep.id === editingOrder?.salesRepUserId);
  const repOptions = currentRep && !currentRep.active ? [currentRep, ...salesReps] : salesReps;

  // Cancelling here would leave the order's stock taken, and moving a cancelled order back would need it taken again
  const isCancelledOrder = editingOrder?.rawStatus === DataConnectOrderStatus.CANCELLED;
  const statusOptions = isCancelledOrder
    ? [DataConnectOrderStatus.CANCELLED]
    : Object.values(DataConnectOrderStatus).filter((s) => s !== DataConnectOrderStatus.CANCELLED);

  const { mutateAsync: updateOrderDetails } = useUpdateOrderDetails();

  const orders: ListOrdersData["orders"] =
    queryData?.orders ?? [];

  const ordersData: Order[] = orders.map(
    (order) => {
      const createdByFullName = `${order?.createdBy?.firstName ?? ""} ${order?.createdBy?.lastName ?? ""}`.trim();
      // The linked rep's current name comes first, then the name saved on older orders, then whoever created the order
      const linkedRepName = order.salesRepUser
        ? `${order.salesRepUser.firstName} ${order.salesRepUser.lastName}`
        : "";
      const rep = linkedRepName || order?.salesRep || (createdByFullName ? createdByFullName : "—");

      return {
        id: order?.id ?? "",
        orderNumber: order?.orderNumber ?? "—",
        hospital:
          order?.hospital?.name ?? "Unknown Hospital",
        date: order?.createdAt ?? new Date().toISOString(),
        status: normalizeOrderStatus(order?.status),
        rawStatus: order.status,
        salesRepUserId: order.salesRepUser?.id ?? null,
        deliveryDate: order.deliveryDate ?? null,
        notes: order.notes ?? null,
        totalAmount: order?.total ?? 0,
        salesRep: rep,
      };
    }
  );

  const filteredData = ordersData.filter((order) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      order.orderNumber
        .toLowerCase()
        .includes(search) ||
      order.hospital
        .toLowerCase()
        .includes(search) ||
      order.salesRep
        .toLowerCase()
        .includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = ordersData
    .filter(
      (order) =>
        order.status === "Delivered"
    )
    .reduce(
      (sum, order) =>
        sum + order.totalAmount,
      0
    );

  const activeCount = ordersData.filter(
    (order) =>
      order.status === "Pending" ||
      order.status === "Confirmed" ||
      order.status === "Shipped"
  ).length;

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadOrders = async () => {
    try {
      await listOrders({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
    } catch (err) {
      // A failed reload keeps the current list, and must never look like the save itself failed
      console.error("Failed to reload orders:", err);
    }
  };

  // Opens on the order's current values, with no error left from an earlier attempt
  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setEditStatus(order.rawStatus);
    setEditRepId(order.salesRepUserId ?? "");
    setEditDeliveryDate(order.deliveryDate ?? "");
    setEditNotes(order.notes ?? "");
    setEditError(null);
  };

  const closeEditModal = () => {
    setEditingOrder(null);
    setEditError(null);
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder || isSavingEdit) return;

    // The rep's name is saved beside their id, since some screens still only read the name
    const rep = allSalesReps.find((r) => r.id === editRepId);

    setIsSavingEdit(true);
    setEditError(null);

    try {
      const result = await updateOrderDetails({
        id: editingOrder.id,
        status: editStatus,
        salesRepUserId: editRepId,
        salesRep: rep ? `${rep.firstName} ${rep.lastName}` : undefined,
        // Empty fields are sent as null to clear them, since a missing value would keep the old one
        deliveryDate: editDeliveryDate || null,
        notes: editNotes || null,
      });
      // An order deleted in the meantime updates nothing rather than failing, so treat that as a failed save
      if (!result.order_update) throw new Error(`Order ${editingOrder.id} no longer exists`);
      setEditingOrder(null);
      await reloadOrders();
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to update order:", err);
      setEditError("Could not update the order. Please try again.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading orders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load orders.
      </div>
    );
  }

  const inputClass =
    "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50";
  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";

  return (
    <div
      className="p-6 space-y-5"
      style={{ background: "var(--ih-bg)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Orders Management
          </h1>

          <p className="text-sm text-slate-500 mt-0.5">
            Manage hospital orders and delivery fulfilment
          </p>
        </div>

        {canManage && (
          <Link
            to="/orders/create"
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Plus size={15} />
            Create Order
          </Link>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
            Active Orders
          </p>

          <p className="text-2xl font-bold text-slate-900">
            {activeCount}
          </p>

          <p className="text-xs text-slate-500">
            Pending, Confirmed, Shipped
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
            Revenue (Delivered)
          </p>

          <p className="text-2xl font-bold text-emerald-700">
            {fmt(totalRevenue)}
          </p>

          <p className="text-xs text-slate-500">
            ZAR — completed orders
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
            Total Orders
          </p>

          <p className="text-2xl font-bold text-slate-900">
            {ordersData.length}
          </p>

          <p className="text-xs text-slate-500">
            All time — current period
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />

            <input
              type="text"
              placeholder="Search by order number, hospital, or sales rep…"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter
              size={14}
              className="text-slate-400 flex-shrink-0"
            />

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">
                All Status
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Confirmed">
                Confirmed
              </option>

              <option value="Shipped">
                Shipped
              </option>

              <option value="Delivered">
                Delivered
              </option>

              <option value="Cancelled">
                Cancelled
              </option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Order
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Hospital
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Date
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Total (ZAR)
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Sales Rep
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
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    No orders match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {order.orderNumber}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-900 max-w-48">
                      <p className="truncate">
                        {order.hospital}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {isNaN(new Date(order.date).getTime())
                        ? "—"
                        : new Date(order.date).toLocaleDateString("en-ZA")}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={order.status}
                      />
                    </td>

                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                      {fmt(order.totalAmount)}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {order.salesRep}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {canManage && (
                          <button
                            onClick={() => openEditModal(order)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            title="Edit Order"
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        <button className="flex items-center gap-1 p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors text-xs font-medium">
                          <Eye size={14} />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">
              {filteredData.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-slate-700">
              {ordersData.length}
            </span>{" "}
            orders
          </p>
        </div>
      </div>

      {/* Edit Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Edit Order {editingOrder.orderNumber}</h2>
                <p className="text-xs text-slate-500">Update the order's status, sales rep, delivery date and notes</p>
              </div>
              <button
                onClick={closeEditModal}
                aria-label="Close"
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {editError && (
              // Announced by screen readers as soon as it appears
              <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdateOrder} className="space-y-4">
              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as DataConnectOrderStatus)}
                  disabled={isCancelledOrder}
                  className={inputClass}
                >
                  {statusOptions.map((s) => (
                    <option key={s} value={s}>
                      {normalizeOrderStatus(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Sales Representative *</label>
                <select
                  value={editRepId}
                  onChange={(e) => setEditRepId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select sales rep…</option>
                  {repOptions.map((rep) => (
                    <option key={rep.id} value={rep.id}>
                      {rep.firstName} {rep.lastName}
                      {!rep.active && " (inactive)"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Delivery Date</label>
                <input
                  type="date"
                  value={editDeliveryDate}
                  onChange={(e) => setEditDeliveryDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Order Notes</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={2}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={isSavingEdit}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  <Save size={15} />
                  {isSavingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}