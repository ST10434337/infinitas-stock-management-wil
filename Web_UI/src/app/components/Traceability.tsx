import { useState } from "react";
import {
  Search,
  MapPin,
  Package,
  Calendar,
  Factory,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
} from "lucide-react";
import {
  useListInventory,
  useListShipments,
} from "@dataconnect/generated/react";
import type {
  ListInventoryData,
  ListShipmentsData,
} from "@dataconnect/generated";

type TraceabilityStatus =
  | "completed"
  | "in-progress"
  | "pending";

interface TraceabilityEvent {
  id: string;
  date: string;
  event: string;
  stage: string;
  location: string;
  details: string;
  actor: string;
  status: TraceabilityStatus;
}

const stageIcons: Record<
  string,
  React.FC<{ size: number }>
> = {
  MANUFACTURER: Factory,
  RECEIVED: Truck,
  WAREHOUSE: MapPin,
  STORAGE: Package,
  STATUS: CheckCircle2,
};

const stageColors: Record<
  string,
  string
> = {
  MANUFACTURER:
    "bg-indigo-100 text-indigo-600",
  RECEIVED:
    "bg-blue-100 text-blue-600",
  WAREHOUSE:
    "bg-teal-100 text-teal-600",
  STORAGE:
    "bg-cyan-100 text-cyan-600",
  STATUS:
    "bg-emerald-100 text-emerald-600",
};

const statusConfig: Record<
  TraceabilityStatus,
  {
    label: string;
    class: string;
    icon: React.FC<{ size: number }>;
  }
> = {
  completed: {
    label: "Completed",
    class:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  "in-progress": {
    label: "In Progress",
    class:
      "bg-blue-50 text-blue-700 border-blue-200",
    icon: Clock,
  },
  pending: {
    label: "Pending",
    class:
      "bg-slate-50 text-slate-500 border-slate-200",
    icon: AlertCircle,
  },
};

export default function Traceability() {
  const [lotNumber, setLotNumber] =
    useState("");

  const [searchPerformed, setSearchPerformed] =
    useState(false);

  const [expandedEvent, setExpandedEvent] =
    useState<string | null>(null);

  const {
    data: inventoryQueryData,
    isLoading: inventoryLoading,
    error: inventoryError,
  } = useListInventory();

  const {
    data: shipmentQueryData,
    isLoading: shipmentsLoading,
    error: shipmentsError,
  } = useListShipments();

  const inventories: ListInventoryData["inventories"] =
    inventoryQueryData?.inventories ?? [];

  const shipments: ListShipmentsData["shipments"] =
    shipmentQueryData?.shipments ?? [];

  const handleSearch = () => {
    setSearchPerformed(true);
    setExpandedEvent(null);
  };

  const matchedInventory =
    lotNumber.trim().length > 0
      ? inventories.find((inventory) => {
          const search =
            lotNumber.trim().toLowerCase();

          return (
            inventory.batch.batchNumber
              .toLowerCase()
              .includes(search)
          );
        })
      : undefined;

  const batch = matchedInventory?.batch;
  const product = batch?.product;
  const manufacturer =
    product?.manufacturer;

  const traceabilityTimeline: TraceabilityEvent[] =
    batch && matchedInventory
      ? [
          ...(batch.manufactureDate
            ? [
                {
                  id: `${batch.batchNumber}-manufactured`,
                  date: batch.manufactureDate,
                  event:
                    "Batch Manufactured",
                  stage:
                    "MANUFACTURER",
                  location:
                    manufacturer?.country
                      ? `${manufacturer.name} — ${manufacturer.country}`
                      : manufacturer?.name ??
                        "Manufacturer location unavailable",
                  actor:
                    manufacturer?.name ??
                    "Manufacturer",
                  details:
                    `Batch ${batch.batchNumber} was manufactured on ${new Date(
                      batch.manufactureDate
                    ).toLocaleDateString(
                      "en-ZA"
                    )}.`,
                  status:
                    "completed" as TraceabilityStatus,
                },
              ]
            : []),

          {
            id: `${batch.batchNumber}-record`,
            date:
              batch.createdAt ??
              batch.receivedDate ??
              batch.manufactureDate ??
              "",
            event:
              "Batch Record Created",
            stage:
              "MANUFACTURER",
            location:
              manufacturer?.country
                ? `${manufacturer.name} — ${manufacturer.country}`
                : manufacturer?.name ??
                  "Manufacturer information unavailable",
            actor:
              manufacturer?.name ??
              "System",
            details:
              `Product ${product?.name ?? "Unknown Product"} was registered under batch ${batch.batchNumber}.`,
            status:
              "completed" as TraceabilityStatus,
          },

          ...(batch.receivedDate
            ? [
                {
                  id: `${batch.batchNumber}-received`,
                  date: batch.receivedDate,
                  event:
                    "Batch Received",
                  stage:
                    "RECEIVED",
                  location:
                    matchedInventory.location?.name ??
                    "Warehouse location unavailable",
                  actor:
                    batch.supplier?.name ??
                    "Supplier",
                  details:
                    `${batch.quantityReceived ?? 0} ${
                      product?.unit ?? "units"
                    } were received into the inventory system from ${
                      batch.supplier?.name ??
                      "the supplier"
                    }.`,
                  status:
                    "completed" as TraceabilityStatus,
                },
              ]
            : []),

          {
            id: `${batch.batchNumber}-stored`,
            date:
              batch.updatedAt ??
              batch.receivedDate ??
              batch.createdAt ??
              "",
            event:
              "Inventory Location Recorded",
            stage:
              "WAREHOUSE",
            location:
              matchedInventory.location?.name ??
              "Location unavailable",
            actor:
              "Inventory Management System",
            details:
              `${matchedInventory.quantity ?? 0} ${
                product?.unit ?? "units"
              } are currently recorded at ${
                matchedInventory.location?.name ??
                "the assigned inventory location"
              }.`,
            status:
              "completed" as TraceabilityStatus,
          },

          {
            id: `${batch.batchNumber}-status`,
            date:
              batch.updatedAt ??
              batch.receivedDate ??
              batch.createdAt ??
              "",
            event:
              "Current Batch Status",
            stage:
              "STATUS",
            location:
              matchedInventory.location?.name ??
              "Inventory system",
            actor:
              "Inventory Management System",
            details:
              `The current batch status is ${
                batch.status ?? "not specified"
              }. Current available quantity: ${
                matchedInventory.quantity ?? 0
              } ${product?.unit ?? "units"}.`,
            status:
              batch.status
                ? "completed"
                : "in-progress",
          },
        ]
      : [];

  const completedSteps =
    traceabilityTimeline.filter(
      (event) =>
        event.status === "completed"
    ).length;

  const searchTerm =
    lotNumber.trim().toLowerCase();

  const relatedShipments =
    searchTerm.length > 0
      ? shipments.filter((shipment) => {
          return (
            shipment.shipmentNumber
              .toLowerCase()
              .includes(searchTerm)
          );
        })
      : [];

  const isLoading =
    inventoryLoading || shipmentsLoading;

  const hasError =
    inventoryError || shipmentsError;

  if (isLoading) {
    return (
      <div className="p-6 text-slate-500">
        Loading traceability data...
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="p-6 text-red-600">
        Failed to load traceability data.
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
          Product Traceability
        </h1>

        <p className="text-sm text-slate-500 mt-0.5">
          Track product batches from
          manufacture to inventory
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Search by Batch Number
        </h3>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={15}
            />

            <input
              type="text"
              value={lotNumber}
              onChange={(e) =>
                setLotNumber(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
              placeholder="Enter batch number"
              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50"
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
            Trace Batch
          </button>
        </div>
      </div>

      {searchPerformed &&
        !matchedInventory && (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
            <AlertCircle
              size={28}
              className="mx-auto text-slate-400 mb-3"
            />

            <h3 className="text-sm font-semibold text-slate-900">
              Batch not found
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              No inventory batch matches "
              {lotNumber}".
            </p>
          </div>
        )}

      {searchPerformed &&
        matchedInventory &&
        batch &&
        product && (
          <>
            {/* Product Summary */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Product Information
                </h3>

                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {completedSteps}/
                  {traceabilityTimeline.length}{" "}
                  Stages Complete
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Product
                  </label>

                  <p className="text-sm font-medium text-slate-900">
                    {product.name ?? "—"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    SKU / NAPPI
                  </label>

                  <p className="font-mono text-sm text-slate-900">
                    {product.sku ?? "—"} /{" "}
                    {product.nappiCode ?? "—"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Batch Number
                  </label>

                  <p className="font-mono text-sm text-slate-900">
                    {batch.batchNumber}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Manufacturer
                  </label>

                  <p className="text-sm text-slate-900">
                    {manufacturer?.name ??
                      "—"}
                    {manufacturer?.country
                      ? `, ${manufacturer.country}`
                      : ""}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Manufactured
                  </label>

                  <p className="text-sm text-slate-900">
                    {batch.manufactureDate
                      ? new Date(
                          batch.manufactureDate
                        ).toLocaleDateString(
                          "en-ZA"
                        )
                      : "—"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Expiry Date
                  </label>

                  <p className="text-sm text-slate-900">
                    {batch.expiryDate
                      ? new Date(
                          batch.expiryDate
                        ).toLocaleDateString(
                          "en-ZA"
                        )
                      : "—"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Current Location
                  </label>

                  <p className="text-sm text-slate-900">
                    {matchedInventory.location?.name ??
                      "—"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                    Current Quantity
                  </label>

                  <p className="text-sm text-slate-900">
                    {matchedInventory.quantity ?? 0}{" "}
                    {product.unit ?? ""}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-slate-600">
                    Batch Lifecycle Progress
                  </p>

                  <p className="text-xs text-slate-500">
                    Manufacture → Inventory
                  </p>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${
                        traceabilityTimeline.length >
                        0
                          ? (completedSteps /
                              traceabilityTimeline.length) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">
                  Batch Traceability Timeline
                </h3>

                <p className="text-xs text-slate-500 mt-0.5">
                  Timeline generated from
                  current inventory and batch
                  records
                </p>
              </div>

              <div className="p-5">
                <div className="space-y-3">
                  {traceabilityTimeline.map(
                    (event, index) => {
                      const isLast =
                        index ===
                        traceabilityTimeline.length -
                          1;

                      const IconComp =
                        stageIcons[
                          event.stage
                        ] ?? Package;

                      const stageColor =
                        stageColors[
                          event.stage
                        ] ??
                        "bg-slate-100 text-slate-500";

                      const sc =
                        statusConfig[
                          event.status
                        ];

                      const StatusIcon =
                        sc.icon;

                      const isExpanded =
                        expandedEvent ===
                        event.id;

                      return (
                        <div
                          key={event.id}
                          className="flex gap-4"
                        >
                          <div className="flex flex-col items-center w-10 flex-shrink-0">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${stageColor}`}
                            >
                              <IconComp
                                size={18}
                              />
                            </div>

                            {!isLast && (
                              <div
                                className={`w-0.5 flex-1 mt-1 min-h-4 ${
                                  event.status ===
                                  "completed"
                                    ? "bg-emerald-200"
                                    : "bg-slate-200"
                                }`}
                              />
                            )}
                          </div>

                          <div className="flex-1 pb-3">
                            <button
                              onClick={() =>
                                setExpandedEvent(
                                  isExpanded
                                    ? null
                                    : event.id
                                )
                              }
                              className="w-full text-left"
                            >
                              <div
                                className={`border rounded-xl p-4 hover:shadow-sm transition-all ${
                                  isExpanded
                                    ? "border-blue-200 shadow-sm"
                                    : "border-slate-200"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                        {
                                          event.stage
                                        }
                                      </span>

                                      <h4 className="text-sm font-semibold text-slate-900">
                                        {
                                          event.event
                                        }
                                      </h4>
                                    </div>

                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                      <span className="flex items-center gap-1 text-xs text-slate-500">
                                        <Calendar
                                          size={
                                            11
                                          }
                                        />

                                        {event.date
                                          ? new Date(
                                              event.date
                                            ).toLocaleString(
                                              "en-ZA"
                                            )
                                          : "Date unavailable"}
                                      </span>

                                      <span className="text-slate-300">
                                        ·
                                      </span>

                                      <span className="flex items-center gap-1 text-xs text-slate-500">
                                        <MapPin
                                          size={
                                            11
                                          }
                                        />

                                        {
                                          event.location
                                        }
                                      </span>
                                    </div>
                                  </div>

                                  <span
                                    className={`flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border flex-shrink-0 ${sc.class}`}
                                  >
                                    <StatusIcon
                                      size={10}
                                    />

                                    {sc.label}
                                  </span>
                                </div>

                                {isExpanded && (
                                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                                    <div>
                                      <p className="text-xs font-semibold text-slate-500 mb-1">
                                        Actor /
                                        Responsible
                                        Party
                                      </p>

                                      <p className="text-sm text-slate-700">
                                        {
                                          event.actor
                                        }
                                      </p>
                                    </div>

                                    <div>
                                      <p className="text-xs font-semibold text-slate-500 mb-1">
                                        Details
                                      </p>

                                      <p className="text-sm text-slate-700 leading-relaxed">
                                        {
                                          event.details
                                        }
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            {/* Real Batch Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">
                  Batch & Supplier
                  Information
                </h3>

                <div className="space-y-2.5">
                  {[
                    {
                      label: "Supplier",
                      value:
                        batch.supplier?.name ??
                        "—",
                    },
                    {
                      label: "Supplier Currency",
                      value:
                        batch.supplier?.currency ??
                        "—",
                    },
                    {
                      label: "Batch Status",
                      value:
                        batch.status ?? "—",
                    },
                    {
                      label: "Quantity Received",
                      value: `${
                        batch.quantityReceived ??
                        0
                      } ${
                        product.unit ?? ""
                      }`,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between p-3 rounded-lg border bg-slate-50 border-slate-200"
                    >
                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>

                      <span className="text-sm text-slate-900">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">
                  Shipment Records
                </h3>

                {relatedShipments.length ===
                0 ? (
                  <p className="text-sm text-slate-500">
                    No shipment records can be
                    directly linked to this batch
                    with the current query data.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {relatedShipments.map(
                      (shipment) => (
                        <div
                          key={shipment.id}
                          className="p-3 border border-slate-200 rounded-lg"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-slate-900">
                                {
                                  shipment.shipmentNumber
                                }
                              </p>

                              <p className="text-xs text-slate-500 mt-1">
                                {
                                  shipment.carrier ??
                                  "Carrier unavailable"
                                }
                              </p>
                            </div>

                            <Truck
                              size={18}
                              className="text-blue-600"
                            />
                          </div>

                          <p className="text-xs text-slate-500 mt-2">
                            Destination:{" "}
                            {shipment.hospital
                              ?.name ?? "—"}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            Estimated Delivery:{" "}
                            {shipment.estimatedDelivery
                              ? new Date(
                                  shipment.estimatedDelivery
                                ).toLocaleDateString(
                                  "en-ZA"
                                )
                              : "—"}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
    </div>
  );
}