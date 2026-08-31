import { useState } from "react";
import {
  Search,
  Plus,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Filter,
} from "lucide-react";
import { useListQuotes } from "@dataconnect/generated/react";
import type { ListQuotesData } from "@dataconnect/generated";

type QuoteStatus =
  | "Draft"
  | "Sent"
  | "Accepted"
  | "Rejected"
  | "Expired";

type Quote = {
  id: string;
  quoteNumber: string;
  hospital: string;
  createdAt: string;
  updatedAt: string;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
  salesRep: string;
};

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
    Expired: {
      class:
        "bg-amber-50 text-amber-700 border-amber-200",
      icon: Clock,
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
  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const {
    data: queryData,
    isLoading,
    error,
  } = useListQuotes();

  const quotes: ListQuotesData["quotes"] =
    queryData?.quotes ?? [];

  const quotesData: Quote[] = quotes.map(
    (quote) => ({
      id: quote.id,

      // The current query does not return a quote number.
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
    .filter(
      (quote) =>
        quote.status === "Accepted"
    )
    .reduce(
      (sum, quote) =>
        sum + quote.total,
      0
    );

  const pendingQuotes = quotesData.filter(
    (quote) =>
      quote.status === "Sent"
  );

  const totalPending = pendingQuotes.reduce(
    (sum, quote) =>
      sum + quote.total,
    0
  );

  const respondedQuotes = quotesData.filter(
    (quote) =>
      quote.status !== "Draft"
  );

  const acceptedCount = quotesData.filter(
    (quote) =>
      quote.status === "Accepted"
  ).length;

  const conversionRate =
    respondedQuotes.length > 0
      ? Math.round(
          (acceptedCount /
            respondedQuotes.length) *
            100
        )
      : 0;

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
            Manage price quotations and proposals
            to hospitals
          </p>
        </div>

        <button
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
          style={{
            background: "var(--ih-blue)",
          }}
        >
          <Plus size={15} />
          Create Quotation
        </button>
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
            {pendingQuotes.length} quotations awaiting
            response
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

              <option value="Draft">
                Draft
              </option>

              <option value="Sent">
                Sent
              </option>

              <option value="Accepted">
                Accepted
              </option>

              <option value="Rejected">
                Rejected
              </option>

              <option value="Expired">
                Expired
              </option>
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
                      {new Date(
                        quote.createdAt
                      ).toLocaleDateString(
                        "en-ZA"
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(
                        quote.updatedAt
                      ).toLocaleDateString(
                        "en-ZA"
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={quote.status}
                      />
                    </td>

                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                      {formatZAR(quote.total)}
                    </td>

                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {quote.salesRep}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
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
    </div>
  );
}