import { useState } from "react";
import {
  Search,
  Truck,
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useListShipments } from "@dataconnect/generated/react";
import type { ListShipmentsData } from "@dataconnect/generated";

type ShipmentStatus =
  | "Processing"
  | "In Transit"
  | "Out for Delivery"
  | "Delivered";

interface Shipment {
  id: string;
  trackingNumber: string;
  orderNumber: string;
  carrier: string;
  hospital: string;
  status: ShipmentStatus;
  estimatedDelivery: string;
}

interface TrackingEvent {
  date: string;
  location: string;
  status: string;
  description: string;
}

const trackingEvents: TrackingEvent[] = [
  {
    date: "2026-06-15 07:30",
    location: "Local Delivery Facility",
    status: "Out for Delivery",
    description: "Shipment is out for delivery to the hospital.",
  },
  {
    date: "2026-06-15 04:45",
    location: "Regional Sorting Hub",
    status: "Arrived at Facility",
    description:
      "Shipment arrived at the regional sorting facility and was allocated for delivery.",
  },
  {
    date: "2026-06-14 21:30",
    location: "Distribution Hub",
    status: "In Transit",
    description:
      "Shipment is in transit between distribution facilities.",
  },
  {
    date: "2026-06-14 15:00",
    location: "Warehouse",
    status: "Picked Up",
    description:
      "Shipment was collected from the warehouse by the carrier.",
  },
];

function normalizeShipmentStatus(
  status: ListShipmentsData["shipments"][number]["status"]
): ShipmentStatus {
  switch (status) {
    case "IN_TRANSIT":
      return "In Transit";
    case "DELIVERED":
      return "Delivered";
    default:
      return "Processing";
  }
}

const statusConfig: Record<
  ShipmentStatus,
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
  "Out for Delivery": {
    class:
      "bg-blue-50 text-blue-700 border-blue-200",
    icon: Truck,
  },
  "In Transit": {
    class:
      "bg-amber-50 text-amber-700 border-amber-200",
    icon: Truck,
  },
  Processing: {
    class:
      "bg-slate-50 text-slate-600 border-slate-200",
    icon: Package,
  },
};

function StatusBadge({
  status,
}: {
  status: ShipmentStatus;
}) {
  const {
    class: cls,
    icon: Icon,
  } = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border ${cls}`}
    >
      <Icon size={11} />
      {status}
    </span>
  );
}

export default function ShipmentTracking() {
  const [trackingNumber, setTrackingNumber] =
    useState("");

  const [searchPerformed, setSearchPerformed] =
    useState(false);

  const {
    data: queryData,
    isLoading,
    error,
  } = useListShipments();

  const rawShipments: ListShipmentsData["shipments"] =
    queryData?.shipments ?? [];

  const shipmentsData: Shipment[] =
    rawShipments.map((shipment) => ({
      id: shipment.id,
      trackingNumber: shipment.shipmentNumber,
      orderNumber: "—",
      carrier: shipment.carrier ?? "—",
      hospital:
        shipment.hospital?.name ??
        "Unknown Hospital",
      status: normalizeShipmentStatus(
        shipment.status
      ),
      estimatedDelivery:
        shipment.estimatedDelivery ??
        "",
    }));

  const selectedShipment = shipmentsData.find(
    (shipment) =>
      shipment.trackingNumber.toLowerCase() ===
      trackingNumber.trim().toLowerCase()
  );

  const handleSearch = () => {
    setSearchPerformed(true);
  };

  const getCurrentLocation = (
    shipment: Shipment
  ) => {
    if (shipment.status === "Delivered") {
      return shipment.hospital;
    }

    if (
      shipment.status ===
      "Out for Delivery"
    ) {
      return "Out for delivery";
    }

    if (
      shipment.status ===
      "In Transit"
    ) {
      return "In transit";
    }

    return "Processing facility";
  };

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading shipments...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Failed to load shipments.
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
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Shipment Tracking
        </h1>

        <p className="text-sm text-slate-500 mt-0.5">
          Track delivery status and location
          of hospital orders
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Track a Shipment
        </h3>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />

            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => {
                setTrackingNumber(
                  e.target.value
                );
              }}
              placeholder="Enter shipment number"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900"
            />
          </div>

          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors"
            style={{
              background: "var(--ih-blue)",
            }}
          >
            <Search size={15} />
            Track
          </button>
        </div>
      </div>

      {searchPerformed &&
        !selectedShipment && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
            <p className="text-sm text-slate-500">
              No shipment found with that shipment
              number.
            </p>
          </div>
        )}

      {searchPerformed &&
        selectedShipment && (
          <>
            {/* Shipment Summary */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {
                      selectedShipment.trackingNumber
                    }
                  </h3>

                  <p className="text-sm text-slate-500 mt-0.5">
                    Hospital:{" "}
                    {
                      selectedShipment.hospital
                    }
                  </p>
                </div>

                <StatusBadge
                  status={
                    selectedShipment.status
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                {[
                  {
                    label: "Carrier",
                    value:
                      selectedShipment.carrier,
                  },
                  {
                    label: "Destination",
                    value:
                      selectedShipment.hospital,
                  },
                  {
                    label: "Est. Delivery",
                    value:
                      selectedShipment.estimatedDelivery
                        ? new Date(
                            selectedShipment.estimatedDelivery
                          ).toLocaleDateString(
                            "en-ZA"
                          )
                        : "—",
                  },
                ].map(
                  ({
                    label,
                    value,
                  }) => (
                    <div key={label}>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                        {label}
                      </label>

                      <p className="text-sm text-slate-900 font-medium">
                        {value}
                      </p>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center gap-3 p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin
                    size={16}
                    className="text-blue-600"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-blue-900">
                    Current Status
                  </p>

                  <p className="text-sm text-blue-800 font-medium">
                    {getCurrentLocation(
                      selectedShipment
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">
                  Shipment Timeline
                </h3>
              </div>

              <div className="p-5">
                <div className="space-y-3">
                  {trackingEvents.map(
                    (
                      event,
                      index
                    ) => {
                      const isLast =
                        index ===
                        trackingEvents.length -
                          1;

                      const isFirst =
                        index === 0;

                      return (
                        <div
                          key={index}
                          className="flex gap-4"
                        >
                          <div className="flex flex-col items-center w-10 flex-shrink-0">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                isFirst
                                  ? "bg-blue-100 text-blue-600"
                                  : "bg-emerald-100 text-emerald-600"
                              }`}
                            >
                              {isFirst ? (
                                <Truck
                                  size={18}
                                />
                              ) : (
                                <CheckCircle2
                                  size={18}
                                />
                              )}
                            </div>

                            {!isLast && (
                              <div className="w-0.5 flex-1 mt-1 min-h-4 bg-slate-200" />
                            )}
                          </div>

                          <div className="flex-1 pb-3">
                            <div
                              className={`border rounded-xl p-4 ${
                                isFirst
                                  ? "border-blue-200 bg-blue-50/30"
                                  : "border-slate-200"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-slate-900">
                                    {
                                      event.status
                                    }
                                  </p>

                                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <span className="flex items-center gap-1 text-xs text-slate-500">
                                      <Clock
                                        size={11}
                                      />

                                      {
                                        event.date
                                      }
                                    </span>

                                    <span className="text-slate-300">
                                      ·
                                    </span>

                                    <span className="flex items-center gap-1 text-xs text-slate-500">
                                      <MapPin
                                        size={11}
                                      />

                                      {
                                        event.location
                                      }
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <p className="text-sm text-slate-600 mt-2">
                                {
                                  event.description
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </>
        )}

      {/* All Shipments */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">
            All Shipments
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Shipment #
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Carrier
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Hospital
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Est. Delivery
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {shipmentsData.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    No shipments found.
                  </td>
                </tr>
              ) : (
                shipmentsData.map(
                  (shipment) => (
                    <tr
                      key={shipment.id}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => {
                        setTrackingNumber(
                          shipment.trackingNumber
                        );

                        setSearchPerformed(
                          true
                        );
                      }}
                    >
                      <td className="px-5 py-3.5 text-sm font-semibold text-blue-600">
                        {
                          shipment.trackingNumber
                        }
                      </td>

                      <td className="px-4 py-3.5 text-sm text-slate-900">
                        {
                          shipment.carrier
                        }
                      </td>

                      <td className="px-4 py-3.5 text-sm text-slate-900 max-w-48">
                        <p className="truncate">
                          {
                            shipment.hospital
                          }
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={
                            shipment.status
                          }
                        />
                      </td>

                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        {shipment.estimatedDelivery
                          ? new Date(
                              shipment.estimatedDelivery
                            ).toLocaleDateString(
                              "en-ZA"
                            )
                          : "—"}
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}