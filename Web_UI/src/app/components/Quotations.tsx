import { useState } from "react";
import {
  Search,
  Plus,
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  Send,
  Filter,
  Trash2,
  X,
  Save,
  Edit2,
} from "lucide-react";
import { QueryFetchPolicy } from "firebase/data-connect";
import {
  useListQuotes,
  useGetQuoteFormData,
  useCreateQuote,
  useCreateQuoteItem,
  useDeleteDraftQuote,
  useUpdateQuote,
} from "@dataconnect/generated/react";
import type { ListQuotesData } from "@dataconnect/generated";
import { listQuotes, QuoteStatus as DataConnectQuoteStatus } from "@dataconnect/generated";
import { can, PERMISSIONS, useRole } from "../access";

type QuoteStatus =
  | "Draft"
  | "Sent"
  | "Accepted"
  | "Rejected";

type Quote = {
  id: string;
  quoteNumber: string;
  hospital: string;
  createdAt: string;
  updatedAt: string;
  status: QuoteStatus;
  // The status as the database has it, which the edit popup starts on
  rawStatus: DataConnectQuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
  salesRep: string;
};

interface LineItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

function normalizeQuoteStatus(
  status: ListQuotesData["quotes"][number]["status"]
): QuoteStatus {
  switch (status) {
    case "DRAFT":
      return "Draft";
    case "SENT":
      return "Sent";
    case "ACCEPTED":
      return "Accepted";
    case "REJECTED":
      return "Rejected";
    default:
      return "Draft";
  }
}

function StatusBadge({
  status,
}: {
  status: QuoteStatus;
}) {
  const config: Record<
    QuoteStatus,
    {
      class: string;
      icon: React.FC<{ size: number }>;
    }
  > = {
    Draft: {
      class:
        "bg-slate-50 text-slate-600 border-slate-200",
      icon: FileText,
    },
    Sent: {
      class:
        "bg-blue-50 text-blue-700 border-blue-200",
      icon: Send,
    },
    Accepted: {
      class:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    Rejected: {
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

const formatZAR = (value: number) =>
  `R ${value.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function Quotations() {
  // Managers can look at quotations, but only admins and sales reps create or edit them
  const canManage = can(PERMISSIONS.manageQuotations, useRole());

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hospitalId, setHospitalId] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { productId: "", quantity: 1, unitPrice: 0 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit Modal State, kept apart from Create so their errors and saving never mix
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [editStatus, setEditStatus] = useState<DataConnectQuoteStatus>(DataConnectQuoteStatus.DRAFT);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const {
    data: queryData,
    isLoading,
    error,
    refetch,
  } = useListQuotes();

  // The form's lists are only loaded for roles that can create quotations
  const { data: formData } = useGetQuoteFormData({ enabled: canManage });
  const { mutateAsync: createQuote } = useCreateQuote();
  const { mutateAsync: createQuoteItem } = useCreateQuoteItem();
  const { mutateAsync: deleteDraftQuote } = useDeleteDraftQuote();
  const { mutateAsync: updateQuote } = useUpdateQuote();

  const hospitals = formData?.hospitals ?? [];
  const products = formData?.products ?? [];

  const quotes: ListQuotesData["quotes"] =
    queryData?.quotes ?? [];

  const quotesData: Quote[] = quotes.map(
    (quote) => ({
      id: quote.id,
      quoteNumber: `Quote ${quote.id.slice(0, 8)}`,
      hospital:
        quote.hospital?.name ??
        "Unknown Hospital",
      createdAt: quote.createdAt,
      updatedAt:
        quote.updatedAt ?? quote.createdAt,
      status: normalizeQuoteStatus(
        quote.status
      ),
      rawStatus: quote.status,
      subtotal: quote.subtotal ?? 0,
      tax: quote.tax ?? 0,
      total: quote.total ?? 0,
      salesRep:
        `${quote.createdBy?.firstName ?? ""} ${quote.createdBy?.lastName ?? ""}`.trim() ||
        "—",
    })
  );

  const filteredData = quotesData.filter(
    (quote) => {
      const search =
        searchTerm.toLowerCase();

      const matchesSearch =
        quote.quoteNumber
          .toLowerCase()
          .includes(search) ||
        quote.hospital
          .toLowerCase()
          .includes(search) ||
        quote.salesRep
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        quote.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    }
  );

  const totalAccepted = quotesData
    .filter((quote) => quote.status === "Accepted")
    .reduce((sum, quote) => sum + quote.total, 0);

  const pendingQuotes = quotesData.filter((quote) => quote.status === "Sent");

  const totalPending = pendingQuotes.reduce(
    (sum, quote) => sum + quote.total,
    0
  );

  const respondedQuotes = quotesData.filter(
    (quote) => quote.status !== "Draft"
  );

  const acceptedCount = quotesData.filter(
    (quote) => quote.status === "Accepted"
  ).length;

  const conversionRate =
    respondedQuotes.length > 0
      ? Math.round((acceptedCount / respondedQuotes.length) * 100)
      : 0;

  // Authoritative calculations for Modal
  const getItemPrice = (prodId: string) => {
    const p = products.find((prod) => prod.id === prodId);
    return p?.landedCost ?? 0;
  };

  const modalSubtotal = lineItems.reduce(
    (sum, item) => sum + (item.unitPrice || getItemPrice(item.productId)) * item.quantity,
    0
  );
  const modalTax = modalSubtotal * 0.15;
  const modalTotal = modalSubtotal + modalTax;

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadQuotes = async () => {
    try {
      await listQuotes({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
    } catch (err) {
      // A failed reload keeps the current list, and must never look like the save itself failed
      console.error("Failed to reload quotations:", err);
    }
  };

  // Opens on the quote's current status, with no error left from an earlier attempt
  const openEditModal = (quote: Quote) => {
    setEditingQuote(quote);
    setEditStatus(quote.rawStatus);
    setEditError(null);
  };

  const closeEditModal = () => {
    setEditingQuote(null);
    setEditError(null);
  };

  const handleUpdateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote || isSavingEdit) return;

    setIsSavingEdit(true);
    setEditError(null);

    try {
      const result = await updateQuote({ id: editingQuote.id, status: editStatus });
      // A quote deleted in the meantime updates nothing rather than failing, so treat that as a failed save
      if (!result.quote_update) throw new Error(`Quote ${editingQuote.id} no longer exists`);
      setEditingQuote(null);
      await reloadQuotes();
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to update quote:", err);
      setEditError("Could not update the quote. Please try again.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Closing throws away what was entered, so the form opens empty next time
  const closeModal = () => {
    setIsModalOpen(false);
    setHospitalId("");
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
    field: keyof LineItem,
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

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!hospitalId) {
      setErrorMessage("Please select a hospital from the database list.");
      return;
    }

    if (lineItems.length === 0 || lineItems.some((item) => !item.productId)) {
      setErrorMessage("Please select a product for all line items.");
      return;
    }

    // A quote can hold each product only once, so a repeated product would fail partway through saving
    const productIds = lineItems.map((item) => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      setErrorMessage("You can't select the same product twice.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    // Set once the quote exists, so a failure after that knows there is a draft to undo
    let newQuoteId: string | null = null;

    try {
      // 1. Create main Quote
      // The server records the signed-in user as the quote's creator
      const result = await createQuote({
        hospitalId,
        status: DataConnectQuoteStatus.DRAFT,
        subtotal: modalSubtotal,
        tax: modalTax,
        total: modalTotal,
      });

      newQuoteId = result.quote_insert.id;

      //  Save each line against the new quote, which is undone below if any line fails
      for (const item of lineItems) {
        if (!item.productId) continue;
        await createQuoteItem({
          quoteId: newQuoteId,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice || getItemPrice(item.productId),
        });
      }

      closeModal();
      await reloadQuotes();
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to create quote:", err);

      if (newQuoteId) {
        // A line failed after the quote was created, so delete the draft and the lines already saved
        try {
          await deleteDraftQuote({ id: newQuoteId });
        } catch (cleanupErr) {
          console.error("Failed to delete the partly created quote:", cleanupErr);
          setErrorMessage(
            "The quote may have been partially created. Please check the quotations list before trying again."
          );
          // Reload the list so the partly created quote can be found there
          reloadQuotes();
          return;
        }
      }

      setErrorMessage("Could not create the quote. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading quotations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load quotations.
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
      style={{
        background: "var(--ih-bg)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Quotations
          </h1>

          <p className="text-sm text-slate-500 mt-0.5">
            Manage price quotations and proposals to hospitals
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer hover:opacity-90"
            style={{
              background: "var(--ih-blue)",
            }}
          >
            <Plus size={15} />
            Create Quotation
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Accepted Value
          </p>

          <p className="text-xl font-bold text-emerald-700">
            {formatZAR(totalAccepted)}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            {acceptedCount} accepted quotations
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Pending Value
          </p>

          <p className="text-xl font-bold text-blue-700">
            {formatZAR(totalPending)}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            {pendingQuotes.length} quotations awaiting response
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Conversion Rate
          </p>

          <p className="text-xl font-bold text-slate-900">
            {conversionRate}%
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            Accepted of responded quotations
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
              placeholder="Search by quote, hospital, or sales rep…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Quote
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Hospital
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Created
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Last Updated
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
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    No quotations match your search.
                  </td>
                </tr>
              ) : (
                filteredData.map((quote) => (
                  <tr
                    key={quote.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {quote.quoteNumber}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-900">
                      {quote.hospital}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(quote.createdAt).toLocaleDateString("en-ZA")}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(quote.updatedAt).toLocaleDateString("en-ZA")}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={quote.status} />
                    </td>

                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                      {formatZAR(quote.total)}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {quote.salesRep}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {canManage && (
                          <button
                            onClick={() => openEditModal(quote)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                            title="Edit Quotation"
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        <button
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          title="View Quotation"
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
              {quotesData.length}
            </span>{" "}
            quotations
          </p>
        </div>
      </div>

      {/* Create Quotation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Create New Quotation</h2>
                <p className="text-xs text-slate-500">Create a transactional quotation with line items</p>
              </div>
              <button
                onClick={closeModal}
                aria-label="Close"
                // Closing mid-save would hide whether the quote was saved
                disabled={isSubmitting}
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

            <form onSubmit={handleCreateQuote} className="space-y-4">
              <div>
                <label className={labelClass}>Database Hospital Selector *</label>
                <select
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select hospital from database…</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.customerCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelClass}>Line Items *</label>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <Plus size={13} /> Add Product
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
                          onChange={(e) => handleLineChange(idx, "quantity", parseInt(e.target.value) || 1)}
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
                          onChange={(e) => handleLineChange(idx, "unitPrice", parseFloat(e.target.value) || 0)}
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

              {/* Summary Totals */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">{formatZAR(modalSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>VAT (15%):</span>
                  <span className="font-semibold text-slate-900">{formatZAR(modalTax)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-1.5 mt-1.5 text-base">
                  <span>Grand Total:</span>
                  <span className="text-blue-700">{formatZAR(modalTotal)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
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
                  {isSubmitting ? "Creating Quote..." : "Create Quote"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Quotation Modal */}
      {editingQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Edit {editingQuote.quoteNumber}</h2>
                <p className="text-xs text-slate-500">Update the quotation's status</p>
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

            <form onSubmit={handleUpdateQuote} className="space-y-4">
              <div>
                <label className={labelClass}>Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as DataConnectQuoteStatus)}
                  className={inputClass}
                >
                  {/* Every status a quote can have, worded like its badge */}
                  {Object.values(DataConnectQuoteStatus).map((s) => (
                    <option key={s} value={s}>
                      {normalizeQuoteStatus(s)}
                    </option>
                  ))}
                </select>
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
