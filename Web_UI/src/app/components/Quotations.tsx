import { useState } from "react";
import { Search, Plus, FileText, Download, Clock, CheckCircle2, XCircle, Send, Filter } from "lucide-react";

interface Quotation {
  id: string;
  quoteNumber: string;
  hospital: string;
  date: string;
  validUntil: string;
  status: "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";
  amount: number;
  salesRep: string;
  items: number;
}

const quotationsData: Quotation[] = [
  {
    id: "1",
    quoteNumber: "QUO-2026-001",
    hospital: "Groote Schuur Hospital",
    date: "2026-05-28",
    validUntil: "2026-06-28",
    status: "Accepted",
    amount: 285278.25,
    salesRep: "Sarah Johnson",
    items: 8,
  },
  {
    id: "2",
    quoteNumber: "QUO-2026-002",
    hospital: "Inkosi Albert Luthuli Central Hospital",
    date: "2026-06-01",
    validUntil: "2026-07-01",
    status: "Sent",
    amount: 836200.00,
    salesRep: "David Martinez",
    items: 15,
  },
  {
    id: "3",
    quoteNumber: "QUO-2026-003",
    hospital: "Steve Biko Academic Hospital",
    date: "2026-06-03",
    validUntil: "2026-07-03",
    status: "Draft",
    amount: 408962.88,
    salesRep: "Michael Chen",
    items: 11,
  },
  {
    id: "4",
    quoteNumber: "QUO-2026-004",
    hospital: "Tygerberg Hospital",
    date: "2026-05-20",
    validUntil: "2026-06-20",
    status: "Rejected",
    amount: 342250.00,
    salesRep: "Sarah Johnson",
    items: 9,
  },
  {
    id: "5",
    quoteNumber: "QUO-2026-005",
    hospital: "Charlotte Maxeke Academic Hospital",
    date: "2026-06-10",
    validUntil: "2026-07-10",
    status: "Sent",
    amount: 531887.50,
    salesRep: "Emily Rodriguez",
    items: 12,
  },
];

function StatusBadge({ status }: { status: Quotation["status"] }) {
  const config: Record<string, { class: string; icon: React.FC<{ size: number }> }> = {
    Accepted: { class: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
    Sent: { class: "bg-blue-50 text-blue-700 border-blue-200", icon: Send },
    Draft: { class: "bg-slate-50 text-slate-600 border-slate-200", icon: FileText },
    Rejected: { class: "bg-red-50 text-red-700 border-red-200", icon: XCircle },
    Expired: { class: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock },
  };
  const { class: cls, icon: Icon } = config[status] || config.Draft;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${cls}`}>
      <Icon size={10} />
      {status}
    </span>
  );
}

export default function Quotations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredData = quotationsData.filter((quote) => {
    const matchesSearch =
      quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.hospital.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.salesRep.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || quote.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAccepted = quotationsData.filter((q) => q.status === "Accepted").reduce((s, q) => s + q.amount, 0);
  const totalPending = quotationsData.filter((q) => q.status === "Sent").reduce((s, q) => s + q.amount, 0);
  const conversionRate = Math.round((quotationsData.filter(q => q.status === "Accepted").length / quotationsData.filter(q => q.status !== "Draft").length) * 100);

  const formatZAR = (v: number) => `R ${v.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Quotations</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage price quotations and proposals to hospitals</p>
        </div>
        <button
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
          style={{ background: "var(--ih-blue)" }}
        >
          <Plus size={15} />
          Create Quotation
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Accepted Value</p>
          <p className="text-xl font-bold text-emerald-700">{formatZAR(totalAccepted)}</p>
          <p className="text-xs text-slate-500 mt-0.5">{quotationsData.filter(q => q.status === "Accepted").length} accepted quotations</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Pending Value</p>
          <p className="text-xl font-bold text-blue-700">{formatZAR(totalPending)}</p>
          <p className="text-xs text-slate-500 mt-0.5">{quotationsData.filter(q => q.status === "Sent").length} quotations awaiting response</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Conversion Rate</p>
          <p className="text-xl font-bold text-slate-900">{conversionRate}%</p>
          <p className="text-xs text-slate-500 mt-0.5">Accepted of sent quotations</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search by quote number, hospital, or sales rep…"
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
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Quote Number</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Hospital</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Issued</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Valid Until</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount (ZAR)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Sales Rep</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-slate-400">No quotations match your search.</td>
                </tr>
              ) : filteredData.map((quote) => {
                const isNearExpiry = new Date(quote.validUntil) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                return (
                  <tr key={quote.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">{quote.quoteNumber}</p>
                      <p className="text-xs text-slate-400">{quote.items} line items</p>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-900">{quote.hospital}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{new Date(quote.date).toLocaleDateString("en-ZA")}</td>
                    <td className="px-4 py-3.5">
                      <p className={`text-xs font-medium ${isNearExpiry && quote.status === "Sent" ? "text-amber-600" : "text-slate-600"}`}>
                        {new Date(quote.validUntil).toLocaleDateString("en-ZA")}
                        {isNearExpiry && quote.status === "Sent" && " ⚠"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={quote.status} />
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                      {formatZAR(quote.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{quote.salesRep}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="View Quotation">
                          <FileText size={15} />
                        </button>
                        <button className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md transition-colors" title="Download PDF">
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing <span className="font-medium text-slate-700">{filteredData.length}</span> of{" "}
            <span className="font-medium text-slate-700">{quotationsData.length}</span> quotations
          </p>
        </div>
      </div>
    </div>
  );
}
