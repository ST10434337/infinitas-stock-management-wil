import { useState } from "react";
import {
  Search,
  FileText,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Filter,
  DollarSign,
  Plus,
  Edit2,
  X,
  Trash2,
  Save,
} from "lucide-react";

import { QueryFetchPolicy } from "firebase/data-connect";
import { getInvoiceByNumber, listInvoices, InvoiceStatus as DataConnectInvoiceStatus } from "@dataconnect/generated";
import {
  useListInvoices,
  useGetInvoiceFormData,
  useCreateInvoice,
  useCreateInvoiceItem,
  useUpdateInvoice,
  useDeleteDraftInvoice,
  //useGetInvoiceByNumberLazy,
} from "@dataconnect/generated/react";
import type { ListInvoicesData } from "@dataconnect/generated";
import { can, PERMISSIONS, useRole } from "../access";

type InvoiceStatus =
  | "Paid"
  | "Pending"
  | "Overdue"
  | "Partially Paid"
  | "Draft"
  | "Cancelled";

type Invoice = {
  id: string;
  invoiceNumber: string;
  orderNumber: string;
  hospital: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  rawStatus: string;
  amount: number;
  paidAmount: number;
};

interface InvoiceLineItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

function StatusBadge({
  status,
}: {
  status: InvoiceStatus;
}) {
  const config: Record<
    InvoiceStatus,
    {
      class: string;
      icon: React.FC<{ size: number }>;
    }
  > = {
    Paid: {
      class: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    Pending: {
      class: "bg-blue-50 text-blue-700 border-blue-200",
      icon: Clock,
    },
    Overdue: {
      class: "bg-red-50 text-red-700 border-red-200",
      icon: AlertTriangle,
    },
    "Partially Paid": {
      class: "bg-amber-50 text-amber-700 border-amber-200",
      icon: DollarSign,
    },
    Draft: {
      class: "bg-slate-50 text-slate-600 border-slate-200",
      icon: FileText,
    },
    Cancelled: {
      class: "bg-slate-100 text-slate-500 border-slate-300",
      icon: X,
    },
  };

  const { class: cls, icon: Icon } = config[status] || config.Pending;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${cls}`}
    >
      <Icon size={10} />
      {status}
    </span>
  );
}

function normalizeInvoiceStatus(status: string): InvoiceStatus {
  switch (status?.toUpperCase()) {
    case "PAID":
      return "Paid";
    case "PENDING":
      return "Pending";
    case "OVERDUE":
      return "Overdue";
    case "DRAFT":
      return "Draft";
    case "CANCELLED":
      return "Cancelled";
    default:
      return "Pending";
  }
}

// A random number to start the create form with, which the user can change
const suggestInvoiceNumber = () =>
  `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

export default function Invoices() {
  // Managers can look at invoices, but only admins and sales reps create or edit them
  const canManage = can(PERMISSIONS.manageInvoices, useRole());

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState(suggestInvoiceNumber);
  const [hospitalId, setHospitalId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<DataConnectInvoiceStatus>(DataConnectInvoiceStatus.PENDING);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    { productId: "", quantity: 1, unitPrice: 0 },
  ]);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [editStatus, setEditStatus] = useState("PENDING");
  const [editDueDate, setEditDueDate] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: queryData, isLoading, error, refetch } = useListInvoices();
  // The form's lists are only loaded for roles that can create invoices
  const { data: formData } = useGetInvoiceFormData({ enabled: canManage });

  const { mutateAsync: createInvoice } = useCreateInvoice();
  const { mutateAsync: createInvoiceItem } = useCreateInvoiceItem();
  const { mutateAsync: updateInvoice } = useUpdateInvoice();
  const { mutateAsync: deleteDraftInvoice } = useDeleteDraftInvoice();

  const hospitals = formData?.hospitals ?? [];
  const orders = formData?.orders ?? [];
  // Only the chosen hospital's orders can be linked, and never a cancelled one
  const hospitalOrders = orders.filter(
    (o) => o.hospital?.id === hospitalId && o.status !== "CANCELLED"
  );
  const products = formData?.products ?? [];

  const invoices: ListInvoicesData["invoices"] = queryData?.invoices ?? [];

  const invoicesData: Invoice[] = invoices.map((invoice) => ({
    id: invoice?.id ?? "",
    invoiceNumber: invoice?.invoiceNumber ?? "—",
    orderNumber: invoice?.order?.orderNumber ?? "—",
    hospital: invoice?.hospital?.name ?? "Unknown Hospital",
    date: invoice?.createdAt ?? new Date().toISOString(),
    dueDate: invoice?.dueDate ?? invoice?.createdAt ?? new Date().toISOString(),
    status: normalizeInvoiceStatus(invoice?.status),
    rawStatus: invoice?.status ?? "PENDING",
    amount: invoice?.total ?? 0,
    paidAmount:
      normalizeInvoiceStatus(invoice?.status) === "Paid"
        ? invoice?.total ?? 0
        : 0,
  }));

  const filteredData = invoicesData.filter((invoice) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(search) ||
      invoice.hospital.toLowerCase().includes(search) ||
      invoice.orderNumber.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalPaid = invoicesData.reduce((sum, invoice) => sum + invoice.paidAmount, 0);
  const totalOutstanding = invoicesData
    .filter((invoice) => invoice.status !== "Paid")
    .reduce((sum, invoice) => sum + (invoice.amount - invoice.paidAmount), 0);
  const overdueAmount = invoicesData
    .filter((invoice) => invoice.status === "Overdue")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const fmt = (value: number) =>
    `R ${value.toLocaleString("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const daysOverdue = (dueDateStr: string) => {
    const time = new Date(dueDateStr).getTime();
    if (isNaN(time)) return 0;
    return Math.ceil(
      (Date.now() - time) / (1000 * 60 * 60 * 24)
    );
  };

  // Authoritative calculations
  const getItemPrice = (pId: string) => {
    const p = products.find((prod) => prod.id === pId);
    return p?.landedCost ?? 0;
  };

  const modalSubtotal = lineItems.reduce(
    (sum, item) => sum + (item.unitPrice || getItemPrice(item.productId)) * item.quantity,
    0
  );
  const modalTax = modalSubtotal * 0.15;
  const modalTotal = modalSubtotal + modalTax;

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadInvoices = async () => {
    try {
      await listInvoices({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
    } catch (err) {
      // A failed reload keeps the current list, and must never look like the save itself failed
      console.error("Failed to reload invoices:", err);
    }
  };

  // Create and Edit share one error message, so opening Create clears any left over from Edit
  const openCreateModal = () => {
    setErrorMessage(null);
    setIsCreateModalOpen(true);
  };

  // Closing throws away what was entered, so the form opens fresh with a new suggested number next time
  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setInvoiceNumber(suggestInvoiceNumber());
    setHospitalId("");
    setOrderId("");
    setDueDate("");
    setStatus(DataConnectInvoiceStatus.PENDING);
    setLineItems([{ productId: "", quantity: 1, unitPrice: 0 }]);
    setErrorMessage(null);
  };

  const handleAddLine = () => {
    setLineItems([...lineItems, { productId: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveLine = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineChange = (
    index: number,
    field: keyof InvoiceLineItem,
    value: string | number
  ) => {
    const updated = [...lineItems];
    if (field === "productId") {
      const pId = value as string;
      const price = getItemPrice(pId);
      updated[index] = { ...updated[index], productId: pId, unitPrice: price };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setLineItems(updated);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!invoiceNumber.trim()) {
      setErrorMessage("Please enter an invoice number.");
      return;
    }

    if (!hospitalId) {
      setErrorMessage("Please select a hospital from the database list.");
      return;
    }

    if (lineItems.length === 0 || lineItems.some((item) => !item.productId)) {
      setErrorMessage("Please select a product for all line items.");
      return;
    }

    // An invoice can hold each product only once, so a repeated product would fail partway through saving
    const productIds = lineItems.map((item) => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      setErrorMessage("You can't select the same product twice.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    // Set once the invoice exists, so a failure after that knows there is a draft to undo
    let newInvoiceId: string | null = null;

    try {
      // 1. Idempotency / Duplicate Check
       const existing = await getInvoiceByNumber({ invoiceNumber: invoiceNumber.trim() });
      if (existing.data?.invoices && existing.data.invoices.length > 0) {
        setErrorMessage(`Invoice number ${invoiceNumber.trim()} already exists. Please use a unique invoice number.`);
        setIsSubmitting(false);
        return;
      }

      // 2. Insert Invoice as a draft, so it can be undone if a line fails
      // The server records the signed-in user as the invoice's creator
      const result = await createInvoice({
        invoiceNumber: invoiceNumber.trim(),
        hospitalId,
        orderId: orderId || undefined,
        status: DataConnectInvoiceStatus.DRAFT,
        dueDate: dueDate || undefined,
        subtotal: modalSubtotal,
        tax: modalTax,
        total: modalTotal,
      });

      newInvoiceId = result.invoice_insert.id;

      // 3. Insert line items, which are undone below if any line fails
      for (const item of lineItems) {
        if (!item.productId) continue;
        await createInvoiceItem({
          invoiceId: newInvoiceId,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice || getItemPrice(item.productId),
        });
      }

      // 4. Give the invoice the chosen status only now that every line is saved
      if (status !== DataConnectInvoiceStatus.DRAFT) {
        try {
          await updateInvoice({ id: newInvoiceId, status });
        } catch (statusErr) {
          // Every line is saved, so the complete invoice is kept as a draft rather than deleted
          console.error("Failed to set the new invoice's status:", statusErr);
          setErrorMessage(
            `Invoice ${invoiceNumber.trim()} was saved as a Draft, but its status could not be set to ${normalizeInvoiceStatus(status)}. Please change it with Edit.`
          );
          // Reload the list so the draft can be found there and edited
          reloadInvoices();
          return;
        }
      }

      closeCreateModal();
      await reloadInvoices();
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to create invoice:", err);

      if (newInvoiceId) {
        // A line failed after the invoice was created, so delete the draft and the lines already saved
        try {
          await deleteDraftInvoice({ id: newInvoiceId });
        } catch (cleanupErr) {
          console.error("Failed to delete the partly created invoice:", cleanupErr);
          setErrorMessage(
            "The invoice may have been partially created. Please check the invoices list before trying again."
          );
          // Reload the list so the partly created invoice can be found there
          reloadInvoices();
          return;
        }
      }

      setErrorMessage("Could not create the invoice. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditModal = (inv: Invoice) => {
    setEditingInvoice(inv);
    setEditStatus(inv.rawStatus || "PENDING");
    setEditDueDate(inv.dueDate ? inv.dueDate.split("T")[0] : "");
    setIsEditModalOpen(true);
  };

  const handleUpdateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await updateInvoice({
        id: editingInvoice.id,
        status: editStatus as any,
        dueDate: editDueDate || undefined,
      });

      setIsEditModalOpen(false);
      setEditingInvoice(null);
      await reloadInvoices();
    } catch (err: any) {
      console.error("Failed to update invoice:", err);
      setErrorMessage(err?.message || "Failed to update invoice.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-6 text-slate-500">Loading invoices...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">Failed to load invoices.</div>;
  }

  const inputClass =
    "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50";
  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track billing, payments, and outstanding accounts
          </p>
        </div>

        {canManage && (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer hover:opacity-90"
            style={{ background: "var(--ih-blue)" }}
          >
            <Plus size={15} />
            Create Invoice
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900">{fmt(totalPaid)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Collected</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock size={16} className="text-blue-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900">{fmt(totalOutstanding)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Outstanding</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle size={16} className="text-red-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-red-700">{fmt(overdueAmount)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Overdue — Action Required</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <FileText size={16} className="text-slate-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900">{invoicesData.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Invoices</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search by invoice number or hospital…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400 flex-shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Draft">Draft</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Invoice
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Hospital
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Issued
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Due Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Amount (ZAR)
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Payment
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {filteredData.map((invoice) => {
                const payPct =
                  invoice.amount > 0
                    ? (invoice.paidAmount / invoice.amount) * 100
                    : 0;

                const overdueDays =
                  invoice.status === "Overdue"
                    ? daysOverdue(invoice.dueDate)
                    : 0;

                return (
                  <tr
                    key={invoice.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      invoice.status === "Overdue" ? "bg-red-50/30" : ""
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {invoice.invoiceNumber}
                      </p>
                      <p className="text-xs text-slate-400">
                        {invoice.orderNumber}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-900 max-w-40">
                      <p className="truncate">{invoice.hospital}</p>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {isNaN(new Date(invoice.date).getTime())
                        ? "—"
                        : new Date(invoice.date).toLocaleDateString("en-ZA")}
                    </td>

                    <td className="px-4 py-3.5">
                      <p
                        className={`text-xs font-medium ${
                          invoice.status === "Overdue"
                            ? "text-red-600"
                            : "text-slate-600"
                        }`}
                      >
                        {isNaN(new Date(invoice.dueDate).getTime())
                          ? "—"
                          : new Date(invoice.dueDate).toLocaleDateString("en-ZA")}
                      </p>
                      {overdueDays > 0 && (
                        <p className="text-xs text-red-600">
                          {overdueDays}d overdue
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={invoice.status} />
                    </td>

                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                      {fmt(invoice.amount)}
                    </td>

                    <td className="px-4 py-3.5 min-w-32">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">
                            {fmt(invoice.paidAmount)}
                          </span>
                          <span className="text-slate-400">
                            {Math.round(payPct)}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              payPct === 100
                                ? "bg-emerald-500"
                                : payPct > 0
                                ? "bg-amber-500"
                                : "bg-slate-300"
                            }`}
                            style={{ width: `${payPct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {canManage && (
                          <button
                            onClick={() => handleOpenEditModal(invoice)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            title="Edit Invoice"
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        <button
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          title="View Invoice"
                        >
                          <FileText size={15} />
                        </button>
                        <button
                          className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
                          title="Download PDF"
                        >
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No invoices found.
                  </td>
                </tr>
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
              {invoicesData.length}
            </span>{" "}
            invoices
          </p>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Create New Invoice</h2>
                <p className="text-xs text-slate-500">Create an invoice with authoritative line item totals</p>
              </div>
              <button
                onClick={closeCreateModal}
                aria-label="Close"
                // Closing mid-save would hide whether the invoice was saved
                disabled={isSubmitting}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {errorMessage && (
              // Announced by screen readers as soon as it appears
              <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Invoice Number *</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Due Date *</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Hospital *</label>
                  <select
                    value={hospitalId}
                    onChange={(e) => setHospitalId(e.target.value)}
                    // Locked while an order is linked, so the invoice can't end up with another hospital's order
                    disabled={!!orderId}
                    className={inputClass}
                    required
                  >
                    <option value="">Select hospital…</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.customerCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Order Reference (Optional)</label>
                  <select
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    // Nothing to choose from until a hospital is picked
                    disabled={!hospitalId}
                    className={inputClass}
                  >
                    <option value="">None</option>
                    {hospitalOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.orderNumber} - {o.hospital?.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as DataConnectInvoiceStatus)}
                  className={inputClass}
                >
                  {/* A new invoice starts as a draft or pending, and later statuses are set with Edit */}
                  <option value="DRAFT">DRAFT</option>
                  <option value="PENDING">PENDING</option>
                </select>
              </div>

              {/* Line Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelClass}>Line Items *</label>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <Plus size={13} /> Add Line Item
                  </button>
                </div>

                {lineItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-6">
                        <label className={labelClass}>Product</label>
                        <select
                          value={item.productId}
                          onChange={(e) => handleLineChange(idx, "productId", e.target.value)}
                          className={inputClass}
                          required
                        >
                          <option value="">Select product…</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          // At least 1 of a product is billed, so anything below 1 becomes 1
                          onChange={(e) => handleLineChange(idx, "quantity", Math.max(1, parseInt(e.target.value) || 1))}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div className="col-span-3">
                        <label className={labelClass}>Unit Price (R)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitPrice}
                          // A price can't be negative, so anything below 0 becomes 0
                          onChange={(e) => handleLineChange(idx, "unitPrice", Math.max(0, parseFloat(e.target.value) || 0))}
                          // Done on leaving the box so prices like 0.50 can still be typed, and stays R0 without a landed cost
                          onBlur={() => {
                            if (!item.unitPrice) handleLineChange(idx, "unitPrice", getItemPrice(item.productId));
                          }}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div className="col-span-1 flex justify-center pb-1">
                        {lineItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(idx)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Authoritative Totals Summary */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">{fmt(modalSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>VAT (15%):</span>
                  <span className="font-semibold text-slate-900">{fmt(modalTax)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-1.5 mt-1.5 text-base">
                  <span>Authoritative Total:</span>
                  <span className="text-blue-700">{fmt(modalTotal)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  <Save size={15} />
                  {isSubmitting ? "Creating..." : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Invoice Modal */}
      {isEditModalOpen && editingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit Invoice {editingInvoice.invoiceNumber}
                </h2>
                <p className="text-xs text-slate-500">Update invoice status and due date</p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleUpdateInvoice} className="space-y-4">
              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className={inputClass}
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="OVERDUE">OVERDUE</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Due Date</label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  <Save size={15} />
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
