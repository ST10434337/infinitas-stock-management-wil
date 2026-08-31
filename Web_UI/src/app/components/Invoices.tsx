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
} from "lucide-react";
import { useListInvoices } from "@dataconnect/generated/react";
import type { ListInvoicesData } from "@dataconnect/generated";

type InvoiceStatus =
  | "Paid"
  | "Pending"
  | "Overdue"
  | "Partially Paid";

type Invoice = {
  id: string;
  invoiceNumber: string;
  orderNumber: string;
  hospital: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  amount: number;
  paidAmount: number;
};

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
      class:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    Pending: {
      class:
        "bg-blue-50 text-blue-700 border-blue-200",
      icon: Clock,
    },
    Overdue: {
      class:
        "bg-red-50 text-red-700 border-red-200",
      icon: AlertTriangle,
    },
    "Partially Paid": {
      class:
        "bg-amber-50 text-amber-700 border-amber-200",
      icon: DollarSign,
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

function normalizeInvoiceStatus(
  status: ListInvoicesData["invoices"][number]["status"]
): InvoiceStatus {
  switch (status) {
    case "PAID":
      return "Paid";

    case "PENDING":
      return "Pending";

    case "OVERDUE":
      return "Overdue";

    default:
      return "Pending";
  }
}

export default function Invoices() {
  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const {
    data: queryData,
    isLoading,
    error,
  } = useListInvoices();

  const invoices: ListInvoicesData["invoices"] =
    queryData?.invoices ?? [];

  const invoicesData: Invoice[] = invoices.map(
    (invoice) => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      orderNumber: "—",
      hospital:
        invoice.hospital?.name ?? "Unknown Hospital",
      date: invoice.createdAt,
      dueDate: invoice.dueDate ?? invoice.createdAt,
      status: normalizeInvoiceStatus(invoice.status),
      amount: invoice.total ?? 0,
      paidAmount:
        normalizeInvoiceStatus(invoice.status) === "Paid"
          ? invoice.total ?? 0
          : 0,
    })
  );

  const filteredData = invoicesData.filter(
    (invoice) => {
      const search =
        searchTerm.toLowerCase();

      const matchesSearch =
        invoice.invoiceNumber
          .toLowerCase()
          .includes(search) ||
        invoice.hospital
          .toLowerCase()
          .includes(search) ||
        invoice.orderNumber
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        invoice.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    }
  );

  const totalPaid = invoicesData.reduce(
    (sum, invoice) =>
      sum + invoice.paidAmount,
    0
  );

  const totalOutstanding = invoicesData
    .filter(
      (invoice) =>
        invoice.status !== "Paid"
    )
    .reduce(
      (sum, invoice) =>
        sum +
        (
          invoice.amount -
          invoice.paidAmount
        ),
      0
    );

  const overdueAmount = invoicesData
    .filter(
      (invoice) =>
        invoice.status === "Overdue"
    )
    .reduce(
      (sum, invoice) =>
        sum + invoice.amount,
      0
    );

  const fmt = (value: number) =>
    `R ${value.toLocaleString("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const daysOverdue = (
    dueDate: string
  ) => {
    return Math.ceil(
      (Date.now() -
        new Date(dueDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading invoices...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load invoices.
      </div>
    );
  }

    return (
    <div
      className="p-6 space-y-5"
      style={{ background: "var(--ih-bg)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Invoices
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track billing, payments, and outstanding accounts
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle2
                size={16}
                className="text-emerald-600"
              />
            </div>
          </div>

          <p className="text-xl font-bold text-slate-900">
            {fmt(totalPaid)}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            Total Collected
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock
                size={16}
                className="text-blue-600"
              />
            </div>
          </div>

          <p className="text-xl font-bold text-slate-900">
            {fmt(totalOutstanding)}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            Total Outstanding
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle
                size={16}
                className="text-red-600"
              />
            </div>
          </div>

          <p className="text-xl font-bold text-red-700">
            {fmt(overdueAmount)}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            Overdue — Action Required
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <FileText
                size={16}
                className="text-slate-600"
              />
            </div>
          </div>

          <p className="text-xl font-bold text-slate-900">
            {invoicesData.length}
          </p>

          <p className="text-xs text-slate-500 mt-0.5">
            Total Invoices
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
              placeholder="Search by invoice number or hospital…"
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

              <option value="Paid">
                Paid
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Overdue">
                Overdue
              </option>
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
                    ? (
                        invoice.paidAmount /
                        invoice.amount
                      ) * 100
                    : 0;

                const overdueDays =
                  invoice.status === "Overdue"
                    ? daysOverdue(invoice.dueDate)
                    : 0;

                return (
                  <tr
                    key={invoice.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      invoice.status === "Overdue"
                        ? "bg-red-50/30"
                        : ""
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
                      <p className="truncate">
                        {invoice.hospital}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(
                        invoice.date
                      ).toLocaleDateString("en-ZA")}
                    </td>

                    <td className="px-4 py-3.5">
                      <p
                        className={`text-xs font-medium ${
                          invoice.status === "Overdue"
                            ? "text-red-600"
                            : "text-slate-600"
                        }`}
                      >
                        {new Date(
                          invoice.dueDate
                        ).toLocaleDateString("en-ZA")}
                      </p>

                      {overdueDays > 0 && (
                        <p className="text-xs text-red-600">
                          {overdueDays}d overdue
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={invoice.status}
                      />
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
                            style={{
                              width: `${payPct}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md"
                          title="View Invoice"
                        >
                          <FileText size={15} />
                        </button>

                        <button
                          className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md"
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
    </div>
  );
}