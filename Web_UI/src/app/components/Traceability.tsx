import { useState } from "react";
import { Search, MapPin, Package, Calendar, Factory, Truck, Shield, CheckCircle2, Clock, AlertCircle, FileText } from "lucide-react";

interface TraceabilityEvent {
  id: string;
  date: string;
  event: string;
  stage: string;
  location: string;
  details: string;
  actor: string;
  documents?: string[];
  status: "completed" | "in-progress" | "pending";
}

const traceabilityTimeline: TraceabilityEvent[] = [
  {
    id: "1",
    date: "2024-01-15 08:00",
    event: "Manufacturing & Batch Release",
    stage: "MANUFACTURER",
    location: "MediSafe Inc. — Shanghai, China",
    actor: "MediSafe Inc.",
    details: "Batch LOT-2024-001 manufactured under ISO 13485 QMS. Full batch record completed. Product: Surgical Gloves — Latex Free (5,000 pairs).",
    documents: ["Batch Record BR-2024-001", "Certificate of Analysis", "ISO 13485 QMS Certificate"],
    status: "completed",
  },
  {
    id: "2",
    date: "2024-01-18 10:30",
    event: "Quality Control & Testing",
    stage: "QUALITY",
    location: "MediSafe Inc. Quality Lab — Shanghai, China",
    actor: "QA Department, MediSafe Inc.",
    details: "Full QC testing completed: sterility, tensile strength, barrier performance, AQL 1.5 sampling. All parameters within specification.",
    documents: ["QC Test Report QC-2024-001", "Sterility Test Certificate"],
    status: "completed",
  },
  {
    id: "3",
    date: "2024-01-22 09:15",
    event: "Packaging & Regulatory Labelling",
    stage: "PACKAGING",
    location: "MediSafe Inc. — Shanghai, China",
    actor: "MediSafe Inc.",
    details: "Products packaged per SA regulatory requirements. Labels include NAPPI code 720459-001, SAHPRA registration, expiry date, and batch number.",
    documents: ["Artwork Approval AF-2024-001", "Packaging QC Checklist"],
    status: "completed",
  },
  {
    id: "4",
    date: "2024-01-25 11:00",
    event: "Export Clearance — China Customs",
    stage: "EXPORT",
    location: "Shanghai Pudong International Airport, China",
    actor: "GlobalMed Freight Forwarders",
    details: "Export declaration filed. Airway Bill AWB-CNS-2024-5678 issued. Shipment cleared for export to South Africa.",
    documents: ["Commercial Invoice", "Packing List", "Airway Bill AWB-CNS-2024-5678", "Certificate of Origin"],
    status: "completed",
  },
  {
    id: "5",
    date: "2024-01-28 07:45",
    event: "SAHPRA Import Permit Verification",
    stage: "REGULATORY",
    location: "Infinitas Health — Johannesburg (Remote Review)",
    actor: "Infinitas Health Regulatory Affairs",
    details: "SAHPRA Import Permit IMP-2024-88231 verified and active. Product confirmed as registered medical device under SAHPRA/2022/001234.",
    documents: ["SAHPRA Import Permit IMP-2024-88231", "SAHPRA Device Registration Certificate"],
    status: "completed",
  },
  {
    id: "6",
    date: "2024-02-02 14:30",
    event: "SA Customs Clearance (SARS)",
    stage: "CUSTOMS",
    location: "OR Tambo International Airport — Johannesburg",
    actor: "SARS Customs & GlobalMed Freight",
    details: "Goods declared under SARS tariff code 4015.19. Import duty and VAT assessed. Full SARS clearance obtained. Consignment released.",
    documents: ["SARS Import Declaration SAD-2024-00234", "Duty Payment Receipt", "Release Notification"],
    status: "completed",
  },
  {
    id: "7",
    date: "2024-02-04 10:00",
    event: "Health Product Inspection",
    stage: "INSPECTION",
    location: "SARS / Port Health — OR Tambo, Johannesburg",
    actor: "Port Health Officials",
    details: "Physical inspection of consignment conducted. Packaging integrity verified. Cold chain / temperature log reviewed. Batch samples taken for spot-check testing. PASSED.",
    documents: ["Port Health Inspection Certificate", "Temperature Log"],
    status: "completed",
  },
  {
    id: "8",
    date: "2024-02-05 15:00",
    event: "Receipt at Infinitas Health Warehouse",
    stage: "WAREHOUSE",
    location: "Infinitas Health Warehouse — Meadowbrook, Johannesburg",
    actor: "Emily Rodriguez (Inventory Clerk)",
    details: "5,000 pairs received against PO-2024-001. Quantity verified by goods receiving. Allocated to Warehouse A, Shelf 12, Bay 3. GRN-2024-001 raised in system.",
    documents: ["Purchase Order PO-2024-001", "Goods Received Note GRN-2024-001"],
    status: "completed",
  },
  {
    id: "9",
    date: "2024-02-05 16:30",
    event: "Warehouse Storage Verification",
    stage: "STORAGE",
    location: "Warehouse A — Shelf 12, Bay 3, Johannesburg",
    actor: "Emily Rodriguez (Inventory Clerk)",
    details: "Product stored at room temperature (20°C). Environmental conditions within specification. System stock updated. Product available for order fulfilment.",
    documents: ["Storage Log", "Temperature Record"],
    status: "completed",
  },
  {
    id: "10",
    date: "2026-06-01 08:00",
    event: "Order Allocation",
    stage: "FULFILLMENT",
    location: "Infinitas Health Warehouse — Johannesburg",
    actor: "Sarah Johnson (Sales Rep) / System",
    details: "800 pairs allocated to Order ORD-2026-001 for Groote Schuur Hospital. Batch reservation made in system. Pick slip generated.",
    documents: ["Order ORD-2026-001", "Pick Slip PS-2026-001"],
    status: "completed",
  },
  {
    id: "11",
    date: "2026-06-01 14:00",
    event: "Outbound Shipment",
    stage: "SHIPMENT",
    location: "Infinitas Health Warehouse → Groote Schuur Hospital",
    actor: "MedExpress Logistics",
    details: "800 pairs dispatched via MedExpress Logistics. Tracking: TRK-2026-001234. Estimated delivery to Groote Schuur Hospital: 2 June 2026.",
    documents: ["Delivery Note DN-2026-001", "Waybill WB-2026-001234"],
    status: "completed",
  },
  {
    id: "12",
    date: "2026-06-02 10:30",
    event: "Delivery & Hospital Acceptance",
    stage: "DELIVERY",
    location: "Groote Schuur Hospital — Cape Town, Western Cape",
    actor: "Groote Schuur Hospital Stores",
    details: "800 pairs delivered and accepted by hospital stores. Delivery confirmed with POD signed. Invoice INV-2026-001 issued.",
    documents: ["Proof of Delivery POD-2026-001", "Invoice INV-2026-001"],
    status: "completed",
  },
];

const stageIcons: Record<string, React.FC<{ size: number }>> = {
  MANUFACTURER: Factory,
  QUALITY: Shield,
  PACKAGING: Package,
  EXPORT: Truck,
  REGULATORY: FileText,
  CUSTOMS: Shield,
  INSPECTION: CheckCircle2,
  WAREHOUSE: MapPin,
  STORAGE: Package,
  FULFILLMENT: Package,
  SHIPMENT: Truck,
  DELIVERY: CheckCircle2,
};

const stageColors: Record<string, string> = {
  MANUFACTURER: "bg-indigo-100 text-indigo-600",
  QUALITY: "bg-blue-100 text-blue-600",
  PACKAGING: "bg-cyan-100 text-cyan-600",
  EXPORT: "bg-violet-100 text-violet-600",
  REGULATORY: "bg-amber-100 text-amber-600",
  CUSTOMS: "bg-orange-100 text-orange-600",
  INSPECTION: "bg-emerald-100 text-emerald-600",
  WAREHOUSE: "bg-teal-100 text-teal-600",
  STORAGE: "bg-teal-100 text-teal-600",
  FULFILLMENT: "bg-blue-100 text-blue-600",
  SHIPMENT: "bg-indigo-100 text-indigo-600",
  DELIVERY: "bg-emerald-100 text-emerald-600",
};

const statusConfig = {
  completed: { label: "Completed", class: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
  "in-progress": { label: "In Progress", class: "bg-blue-50 text-blue-700 border-blue-200", icon: Clock },
  pending: { label: "Pending", class: "bg-slate-50 text-slate-500 border-slate-200", icon: AlertCircle },
};

export default function Traceability() {
  const [lotNumber, setLotNumber] = useState("LOT-2024-001");
  const [searchPerformed, setSearchPerformed] = useState(true);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const handleSearch = () => {
    setSearchPerformed(true);
  };

  const completedSteps = traceabilityTimeline.filter(e => e.status === "completed").length;

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Product Traceability</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Full supply chain audit trail — manufacturer to hospital delivery
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Search by Lot / Batch Number</h3>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              value={lotNumber}
              onChange={(e) => setLotNumber(e.target.value)}
              placeholder="Enter lot number (e.g., LOT-2024-001)"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50"
            />
          </div>
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Search size={15} />
            Trace Batch
          </button>
        </div>
      </div>

      {searchPerformed && (
        <>
          {/* Product Summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900">Product Information</h3>
              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {completedSteps}/{traceabilityTimeline.length} Stages Complete
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Product</label>
                <p className="text-sm font-medium text-slate-900">Surgical Gloves — Latex Free</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">SKU / NAPPI</label>
                <p className="font-mono text-sm text-slate-900">GLV-LF-001 / 720459-001</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Lot Number</label>
                <p className="font-mono text-sm text-slate-900">{lotNumber}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Manufacturer</label>
                <p className="text-sm text-slate-900">MediSafe Inc., China</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-600">Supply Chain Progress</p>
                <p className="text-xs text-slate-500">Manufacturer → Hospital</p>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${(completedSteps / traceabilityTimeline.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Full Traceability Timeline</h3>
              <p className="text-xs text-slate-500 mt-0.5">Click any event to view documents and details</p>
            </div>
            <div className="p-5">
              <div className="space-y-3">
                {traceabilityTimeline.map((event, index) => {
                  const isLast = index === traceabilityTimeline.length - 1;
                  const IconComp = stageIcons[event.stage] || Package;
                  const sc = statusConfig[event.status];
                  const StatusIcon = sc.icon;
                  const isExpanded = expandedEvent === event.id;

                  return (
                    <div key={event.id} className="flex gap-4">
                      {/* Timeline dot + line */}
                      <div className="flex flex-col items-center w-10 flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${stageColors[event.stage] || "bg-slate-100 text-slate-500"}`}>
                          <IconComp size={18} />
                        </div>
                        {!isLast && (
                          <div className={`w-0.5 flex-1 mt-1 min-h-4 ${event.status === "completed" ? "bg-emerald-200" : "bg-slate-200"}`} />
                        )}
                      </div>

                      {/* Event Card */}
                      <div className="flex-1 pb-3">
                        <button
                          onClick={() => setExpandedEvent(isExpanded ? null : event.id)}
                          className="w-full text-left"
                        >
                          <div className={`border rounded-xl p-4 hover:shadow-sm transition-all ${isExpanded ? "border-blue-200 shadow-sm" : "border-slate-200"}`}>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{event.stage}</span>
                                  <h4 className="text-sm font-semibold text-slate-900">{event.event}</h4>
                                </div>
                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                  <span className="flex items-center gap-1 text-xs text-slate-500">
                                    <Calendar size={11} />
                                    {new Date(event.date).toLocaleString("en-ZA")}
                                  </span>
                                  <span className="text-slate-300">·</span>
                                  <span className="flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin size={11} />
                                    {event.location}
                                  </span>
                                </div>
                              </div>
                              <span className={`flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border flex-shrink-0 ${sc.class}`}>
                                <StatusIcon size={10} />
                                {sc.label}
                              </span>
                            </div>

                            {isExpanded && (
                              <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                                <div>
                                  <p className="text-xs font-semibold text-slate-500 mb-1">Actor / Responsible Party</p>
                                  <p className="text-sm text-slate-700">{event.actor}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-slate-500 mb-1">Details</p>
                                  <p className="text-sm text-slate-700 leading-relaxed">{event.details}</p>
                                </div>
                                {event.documents && event.documents.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-slate-500 mb-2">Supporting Documents</p>
                                    <div className="flex flex-wrap gap-2">
                                      {event.documents.map((doc) => (
                                        <span
                                          key={doc}
                                          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100"
                                        >
                                          <FileText size={11} />
                                          {doc}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Compliance & Partners */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Certifications & Compliance</h3>
              <div className="space-y-2.5">
                {[
                  { label: "SAHPRA Registered", detail: "Registration: SAHPRA/2022/001234", ok: true },
                  { label: "ISO 13485:2016 QMS", detail: "Certificate valid until Dec 2026", ok: true },
                  { label: "CE Marking", detail: "Certificate: CE-2024-5678", ok: true },
                  { label: "FDA Cleared", detail: "Not applicable", ok: null },
                  { label: "SARS Import Cleared", detail: "SAD-2024-00234 · Duty paid", ok: true },
                ].map((cert) => (
                  <div
                    key={cert.label}
                    className={`flex items-center justify-between p-3 rounded-lg border ${cert.ok === true ? "bg-emerald-50 border-emerald-200" : cert.ok === false ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-200"}`}
                  >
                    <span className={`text-sm font-medium ${cert.ok === true ? "text-emerald-900" : cert.ok === false ? "text-red-900" : "text-slate-500"}`}>
                      {cert.label}
                    </span>
                    <span className={`text-xs ${cert.ok === true ? "text-emerald-700" : "text-slate-400"}`}>
                      {cert.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Supply Chain Partners</h3>
              <div className="space-y-2.5">
                {[
                  { role: "Manufacturer", name: "MediSafe Inc.", location: "Shanghai, China", type: "Approved Supplier" },
                  { role: "Freight Forwarder", name: "GlobalMed Freight Forwarders", location: "Johannesburg", type: "Logistics Partner" },
                  { role: "Customs Broker", name: "SA Trade Customs Brokers", location: "OR Tambo, Johannesburg", type: "Licensed SARS Agent" },
                  { role: "Last-Mile Delivery", name: "MedExpress Logistics", location: "Nationwide", type: "Cold Chain Certified" },
                  { role: "End Customer", name: "Groote Schuur Hospital", location: "Cape Town, Western Cape", type: "Public Hospital" },
                ].map((p) => (
                  <div key={p.role} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{p.role}</p>
                      <p className="text-sm font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.location}</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {p.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
