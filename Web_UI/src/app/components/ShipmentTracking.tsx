import { useState } from "react";
import { Search, Truck, Package, MapPin, Clock, CheckCircle2, XCircle } from "lucide-react";

interface Shipment {
  id: string;
  trackingNumber: string;
  orderNumber: string;
  carrier: string;
  origin: string;
  destination: string;
  hospital: string;
  status: "In Transit" | "Delivered" | "Processing" | "Out for Delivery";
  estimatedDelivery: string;
  currentLocation: string;
}

interface TrackingEvent {
  date: string;
  location: string;
  status: string;
  description: string;
}

const shipmentsData: Shipment[] = [
  {
    id: "1",
    trackingNumber: "TRK-2026-001234",
    orderNumber: "ORD-2026-002",
    carrier: "MedExpress Logistics",
    origin: "Infinitas Health Warehouse — Johannesburg",
    destination: "Charlotte Maxeke Academic Hospital — Johannesburg",
    hospital: "Charlotte Maxeke Johannesburg Academic Hospital",
    status: "In Transit",
    estimatedDelivery: "2026-06-16",
    currentLocation: "Johannesburg Central Depot",
  },
  {
    id: "2",
    trackingNumber: "TRK-2026-001235",
    orderNumber: "ORD-2026-001",
    carrier: "HealthCare Delivery (SA)",
    origin: "Infinitas Health Warehouse — Johannesburg",
    destination: "Groote Schuur Hospital — Cape Town",
    hospital: "Groote Schuur Hospital",
    status: "Delivered",
    estimatedDelivery: "2026-06-02",
    currentLocation: "Groote Schuur Hospital",
  },
  {
    id: "3",
    trackingNumber: "TRK-2026-001236",
    orderNumber: "ORD-2026-003",
    carrier: "MedExpress Logistics",
    origin: "Infinitas Health Warehouse — Johannesburg",
    destination: "Steve Biko Academic Hospital — Pretoria",
    hospital: "Steve Biko Academic Hospital",
    status: "Out for Delivery",
    estimatedDelivery: "2026-06-15",
    currentLocation: "Pretoria Local Facility",
  },
];

const trackingEvents: TrackingEvent[] = [
  {
    date: "2026-06-15 07:30",
    location: "Pretoria Local Facility",
    status: "Out for Delivery",
    description: "Shipment out for delivery to Steve Biko Academic Hospital",
  },
  {
    date: "2026-06-15 04:45",
    location: "Pretoria Sorting Hub",
    status: "Arrived at Facility",
    description: "Shipment arrived at Pretoria sorting facility — allocated for morning run",
  },
  {
    date: "2026-06-14 21:30",
    location: "Johannesburg — OR Tambo Distribution Hub",
    status: "In Transit",
    description: "Shipment in transit — Johannesburg to Pretoria corridor",
  },
  {
    date: "2026-06-14 15:00",
    location: "Infinitas Health Warehouse — Meadowbrook, Johannesburg",
    status: "Picked Up",
    description: "Shipment collected by MedExpress Logistics driver",
  },
  {
    date: "2026-06-14 11:00",
    location: "Infinitas Health Warehouse — Meadowbrook, Johannesburg",
    status: "Processing",
    description: "Order picked, packed and quality-checked. Delivery note DN-2026-003 issued.",
  },
];

const statusConfig: Record<string, { class: string; icon: React.FC<{ size: number }> }> = {
  Delivered: { class: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
  "Out for Delivery": { class: "bg-blue-50 text-blue-700 border-blue-200", icon: Truck },
  "In Transit": { class: "bg-amber-50 text-amber-700 border-amber-200", icon: Truck },
  Processing: { class: "bg-slate-50 text-slate-600 border-slate-200", icon: Package },
};

function StatusBadge({ status }: { status: Shipment["status"] }) {
  const { class: cls, icon: Icon } = statusConfig[status] || statusConfig.Processing;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border ${cls}`}>
      <Icon size={11} />
      {status}
    </span>
  );
}

export default function ShipmentTracking() {
  const [trackingNumber, setTrackingNumber] = useState("TRK-2026-001236");
  const [searchPerformed, setSearchPerformed] = useState(true);

  const selectedShipment = shipmentsData.find((s) => s.trackingNumber === trackingNumber);

  const handleSearch = () => setSearchPerformed(true);

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Shipment Tracking</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track delivery status and location of hospital orders</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">Track a Shipment</h3>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number (e.g. TRK-2026-001236)"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900"
            />
          </div>
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Search size={15} />
            Track
          </button>
        </div>
      </div>

      {searchPerformed && selectedShipment && (
        <>
          {/* Shipment Summary */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{selectedShipment.trackingNumber}</h3>
                <p className="text-sm text-slate-500 mt-0.5">Order: {selectedShipment.orderNumber}</p>
              </div>
              <StatusBadge status={selectedShipment.status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
              {[
                { label: "Carrier", value: selectedShipment.carrier },
                { label: "Origin", value: selectedShipment.origin },
                { label: "Destination", value: `${selectedShipment.hospital}` },
                { label: "Est. Delivery", value: new Date(selectedShipment.estimatedDelivery).toLocaleDateString("en-ZA") },
              ].map(({ label, value }) => (
                <div key={label}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</label>
                  <p className="text-sm text-slate-900 font-medium">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin size={16} className="text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-900">Current Location</p>
                <p className="text-sm text-blue-800 font-medium">{selectedShipment.currentLocation}</p>
              </div>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Shipment Timeline</h3>
            </div>
            <div className="p-5">
              <div className="space-y-3">
                {trackingEvents.map((event, index) => {
                  const isLast = index === trackingEvents.length - 1;
                  const isFirst = index === 0;

                  return (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center w-10 flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isFirst ? "bg-blue-100 text-blue-600" : "bg-emerald-100 text-emerald-600"}`}>
                          {isFirst ? <Truck size={18} /> : <CheckCircle2 size={18} />}
                        </div>
                        {!isLast && <div className="w-0.5 flex-1 mt-1 min-h-4 bg-slate-200" />}
                      </div>
                      <div className={`flex-1 pb-3 ${!isLast ? "mb-0" : ""}`}>
                        <div className={`border rounded-xl p-4 ${isFirst ? "border-blue-200 bg-blue-50/30" : "border-slate-200"}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{event.status}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="flex items-center gap-1 text-xs text-slate-500">
                                  <Clock size={11} />
                                  {new Date(event.date).toLocaleString("en-ZA")}
                                </span>
                                <span className="text-slate-300">·</span>
                                <span className="flex items-center gap-1 text-xs text-slate-500">
                                  <MapPin size={11} />
                                  {event.location}
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-slate-600 mt-2">{event.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* All Active Shipments */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">All Shipments</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Tracking #</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Order</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Carrier</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Hospital</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Est. Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {shipmentsData.map((shipment) => (
                <tr
                  key={shipment.id}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => { setTrackingNumber(shipment.trackingNumber); setSearchPerformed(true); }}
                >
                  <td className="px-5 py-3.5 text-sm font-semibold text-blue-600">{shipment.trackingNumber}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{shipment.orderNumber}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-900">{shipment.carrier}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-900 max-w-48">
                    <p className="truncate">{shipment.hospital}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={shipment.status} />
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {new Date(shipment.estimatedDelivery).toLocaleDateString("en-ZA")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
