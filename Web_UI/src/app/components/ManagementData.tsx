import React, { useState } from "react";
import {
  Building2,
  Truck,
  MapPin,
  UserCheck,
  Hospital as HospitalIcon,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  AlertCircle,
} from "lucide-react";

import { QueryFetchPolicy } from "firebase/data-connect";
import {
  listManufacturers,
  listSuppliers,
  listInventoryLocations,
  listHospitals,
  listSalesReps,
} from "@dataconnect/generated";
import {
  useListManufacturers,
  useListSuppliers,
  useListInventoryLocations,
  useListHospitals,
  useListSalesReps,
  useCreateManufacturerRecord,
  useDeleteManufacturerRecord,
  useCreateSupplierRecord,
  useDeleteSupplierRecord,
  useCreateLocationRecord,
  useDeleteLocationRecord,
  useCreateHospitalRecord,
  useDeleteHospitalRecord,
  useDeleteUserRecord,
} from "@dataconnect/generated/react";
import { canManageTab, canViewTab, useRole, type ManagementTab } from "../access";

type TabType = ManagementTab;

// Loads a list straight from the server instead of Data Connect's stored copy
const FROM_SERVER = { fetchPolicy: QueryFetchPolicy.SERVER_ONLY };

// Every tab, of which each role only sees those access.ts allows
const ALL_TABS: { id: TabType; label: string; icon: typeof Building2 }[] = [
  { id: "manufacturers", label: "Manufacturers", icon: Building2 },
  { id: "suppliers", label: "Suppliers", icon: Truck },
  { id: "locations", label: "Locations", icon: MapPin },
  { id: "hospitals", label: "Hospitals", icon: HospitalIcon },
  { id: "salesReps", label: "Sales Reps", icon: UserCheck },
];

// What each tab's records are called in messages
const RECORD_NAME: Record<TabType, string> = {
  manufacturers: "manufacturer",
  suppliers: "supplier",
  locations: "location",
  hospitals: "hospital",
  salesReps: "sales rep",
};

export default function ManagementData() {
  // Each role only sees its own tabs, and the page opens on the first of them
  const role = useRole();
  const tabs = ALL_TABS.filter((tab) => canViewTab(tab.id, role));
  const [activeTab, setActiveTab] = useState<TabType>(tabs[0]?.id ?? "manufacturers");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshFailures, setRefreshFailures] = useState<Partial<Record<TabType, boolean>>>({});

  // Modal State
  const [showModal, setShowModal] = useState(false);
  // Shown inside the pop-up, since anything behind its overlay can't be seen
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form Fields
  const [mName, setMName] = useState("");
  const [mCountry, setMCountry] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");

  const [sName, setSName] = useState("");
  const [sManufacturerId, setSManufacturerId] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sCurrency, setSCurrency] = useState("ZAR");

  const [lName, setLName] = useState("");
  const [lDescription, setLDescription] = useState("");

  const [hCode, setHCode] = useState("");
  const [hName, setHName] = useState("");
  const [hAddress, setHAddress] = useState("");
  const [hPhone, setHPhone] = useState("");
  const [hEmail, setHEmail] = useState("");

  // Queries, only for the tabs this role can see (the supplier form's manufacturer list has the same viewers)
  const { data: mData, refetch: refetchM } = useListManufacturers({ enabled: canViewTab("manufacturers", role) });
  const { data: sData, refetch: refetchS } = useListSuppliers({ enabled: canViewTab("suppliers", role) });
  const { data: lData, refetch: refetchL } = useListInventoryLocations({ enabled: canViewTab("locations", role) });
  const { data: hData, refetch: refetchH } = useListHospitals({ enabled: canViewTab("hospitals", role) });
  const { data: rData, refetch: refetchR } = useListSalesReps({ enabled: canViewTab("salesReps", role) });

  // Sales reps can't be added here, as a profile on its own has no sign-in account
  const canAdd = canManageTab(activeTab, role) && activeTab !== "salesReps";
  const canDelete = canManageTab(activeTab, role);

  // Mutations
  const { mutateAsync: createManufacturer } = useCreateManufacturerRecord();
  const { mutateAsync: deleteManufacturer } = useDeleteManufacturerRecord();

  const { mutateAsync: createSupplier } = useCreateSupplierRecord();
  const { mutateAsync: deleteSupplier } = useDeleteSupplierRecord();

  const { mutateAsync: createLocation } = useCreateLocationRecord();
  const { mutateAsync: deleteLocation } = useDeleteLocationRecord();

  const { mutateAsync: createHospital } = useCreateHospitalRecord();
  const { mutateAsync: deleteHospital } = useDeleteHospitalRecord();

  const { mutateAsync: deleteUser } = useDeleteUserRecord();

  // Data Connect hands back its first copy of a list on every refetch, so load a fresh one from the server first
  const reloadList = async (loadFromServer: () => Promise<unknown>, refetch: () => Promise<unknown>, tab?: TabType) => {
    try {
      await loadFromServer();
      await refetch();
    } catch (err) {
      // A failed reload keeps the current list, and must never look like the save itself failed
      console.error("Failed to reload the list:", err);
      if (tab) setRefreshFailures((previous) => ({ ...previous, [tab]: true }));
    }
  };

  // Another user may have changed reference data since this tab was last opened.
  // Refresh the selected allowed tab from the server before updating its query result.
  const refreshTab = (tab: TabType) => {
    if (!canViewTab(tab, role)) return;
    setRefreshFailures((previous) => ({ ...previous, [tab]: false }));
    const refresh = {
      manufacturers: () => reloadList(() => listManufacturers(FROM_SERVER), refetchM, tab),
      suppliers: () => reloadList(() => listSuppliers(FROM_SERVER), refetchS, tab),
      locations: () => reloadList(() => listInventoryLocations(FROM_SERVER), refetchL, tab),
      hospitals: () => reloadList(() => listHospitals(FROM_SERVER), refetchH, tab),
      salesReps: () => reloadList(() => listSalesReps(FROM_SERVER), refetchR, tab),
    };
    void refresh[tab]();
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === activeTab || !canViewTab(tab, role)) return;
    setActiveTab(tab);
    refreshTab(tab);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteError = (err: unknown) => {
    // Log the real error, but only tell the user what happened, never the database's text
    console.error("Failed to delete the record:", err);
    const record = RECORD_NAME[activeTab];
    // The server stops a delete while other records point at it, and its message has extra rollback notes, so the page writes its own
    const isBlocked = String((err as Error)?.message ?? "").includes("has records associated with it and cannot be deleted");
    setErrorMessage(
      isBlocked
        ? `This ${record} has records associated with it and cannot be deleted.`
        : `Could not delete the ${record}. Please try again.`
    );
    setTimeout(() => setErrorMessage(null), 4000);
  };

  // Handlers for Adding Entities
  const handleAddEntity = async (e: React.FormEvent) => {
    e.preventDefault();
    // A second click while saving would add the same record twice, and nothing is added where the role may not
    if (isSaving || !canAdd) return;

    // A required field of only spaces passes the browser's own check, so it is caught here
    const requiredFields: Record<Exclude<TabType, "salesReps">, string[]> = {
      manufacturers: [mName],
      suppliers: [sName],
      locations: [lName],
      hospitals: [hCode, hName],
    };
    if (requiredFields[activeTab].some((value) => !value.trim())) {
      setFormError("Please fill in every field marked with *.");
      return;
    }

    // Two hospitals can't share a customer code, whatever its letter case or spacing
    if (activeTab === "hospitals") {
      const taken = (hData?.hospitals ?? []).find(
        (h) => h.customerCode.trim().toLowerCase() === hCode.trim().toLowerCase()
      );
      if (taken) {
        setFormError(`Customer code ${taken.customerCode} is already used by ${taken.name}.`);
        return;
      }
    }
    setFormError(null);

    // Every field is saved without the spaces around it, and a field left empty is not saved at all
    const clean = (value: string) => value.trim() || undefined;

    setIsSaving(true);
    try {
      if (activeTab === "manufacturers") {
        await createManufacturer({
          name: mName.trim(),
          country: clean(mCountry),
          email: clean(mEmail),
          phone: clean(mPhone),
        });
        showToast("Manufacturer added successfully!");
        reloadList(() => listManufacturers(FROM_SERVER), refetchM);
      } else if (activeTab === "suppliers") {
        await createSupplier({
          name: sName.trim(),
          manufacturerId: sManufacturerId || undefined,
          email: clean(sEmail),
          phone: clean(sPhone),
          currency: clean(sCurrency),
        });
        showToast("Supplier added successfully!");
        reloadList(() => listSuppliers(FROM_SERVER), refetchS);
      } else if (activeTab === "locations") {
        await createLocation({
          name: lName.trim(),
          description: clean(lDescription),
        });
        showToast("Location added successfully!");
        reloadList(() => listInventoryLocations(FROM_SERVER), refetchL);
      } else if (activeTab === "hospitals") {
        await createHospital({
          customerCode: hCode.trim(),
          name: hName.trim(),
          address: clean(hAddress),
          phone: clean(hPhone),
          email: clean(hEmail),
        });
        showToast("Hospital added successfully!");
        reloadList(() => listHospitals(FROM_SERVER), refetchH);
      }

      setShowModal(false);
      resetForms();
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to save the record:", err);
      setFormError(`Could not save the ${RECORD_NAME[activeTab]}. Please try again.`);
    } finally {
      setIsSaving(false);
    }
  };

  const resetForms = () => {
    setMName(""); setMCountry(""); setMEmail(""); setMPhone("");
    setSName(""); setSManufacturerId(""); setSEmail(""); setSPhone(""); setSCurrency("ZAR");
    setLName(""); setLDescription("");
    setHCode(""); setHName(""); setHAddress(""); setHPhone(""); setHEmail("");
  };

  // Closing throws away what was entered, so the pop-up opens empty next time
  const closeModal = () => {
    setShowModal(false);
    resetForms();
    setFormError(null);
  };

  // Handlers for Deleting Entities
  const handleDelete = async (id: string, name: string) => {
    if (!canDelete || !window.confirm(`Are you sure you want to permanently delete "${name}"?`)) {
      return;
    }
    try {
      if (activeTab === "manufacturers") {
        await deleteManufacturer({ id });
        showToast(`Manufacturer "${name}" deleted.`);
        reloadList(() => listManufacturers(FROM_SERVER), refetchM);
      } else if (activeTab === "suppliers") {
        await deleteSupplier({ id });
        showToast(`Supplier "${name}" deleted.`);
        reloadList(() => listSuppliers(FROM_SERVER), refetchS);
      } else if (activeTab === "locations") {
        await deleteLocation({ id });
        showToast(`Location "${name}" deleted.`);
        reloadList(() => listInventoryLocations(FROM_SERVER), refetchL);
      } else if (activeTab === "hospitals") {
        await deleteHospital({ id });
        showToast(`Hospital "${name}" deleted.`);
        reloadList(() => listHospitals(FROM_SERVER), refetchH);
      } else if (activeTab === "salesReps") {
        await deleteUser({ id });
        showToast(`Sales Rep "${name}" deleted.`);
        reloadList(() => listSalesReps(FROM_SERVER), refetchR);
      }
    } catch (err) {
      handleDeleteError(err);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50";
  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 space-y-6" style={{ background: "var(--ih-bg)" }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-xl shadow-lg text-sm font-medium animate-bounce">
          <CheckCircle2 size={18} />
          {toastMessage}
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        // Announced by screen readers as soon as it appears
        <div role="alert" className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl shadow-lg text-sm font-medium">
          <AlertCircle size={18} />
          {errorMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Management Data</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage dropdown entities and database reference values
          </p>
        </div>
        {canAdd && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Plus size={16} />
            Add New {tabs.find((t) => t.id === activeTab)?.label.slice(0, -1) || "Item"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? "border-blue-600 text-blue-600 bg-white/50 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {refreshFailures[activeTab] && (
        <div role="alert" className="flex items-center justify-between gap-3 p-3 rounded-lg bg-amber-50 text-amber-800 text-sm">
          <span>Could not refresh this list. The displayed information may be outdated.</span>
          <button onClick={() => refreshTab(activeTab)} className="font-semibold underline">Retry</button>
        </div>
      )}

      {/* Main Table / Grid */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {activeTab === "manufacturers" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Country</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(mData?.manufacturers || []).map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{m.name}</td>
                  <td className="px-5 py-3.5">{m.country || "-"}</td>
                  {canDelete && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(m.id, m.name)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Manufacturer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {(mData?.manufacturers || []).length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    No manufacturers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {activeTab === "suppliers" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Manufacturer</th>
                <th className="px-5 py-3">Currency</th>
                <th className="px-5 py-3">Email</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(sData?.suppliers || []).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{s.name}</td>
                  <td className="px-5 py-3.5">{s.manufacturer?.name || "-"}</td>
                  <td className="px-5 py-3.5">{s.currency || "ZAR"}</td>
                  <td className="px-5 py-3.5">{s.email || "-"}</td>
                  {canDelete && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(s.id, s.name)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Supplier"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {(sData?.suppliers || []).length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    No suppliers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {activeTab === "locations" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Location Name</th>
                <th className="px-5 py-3">Description</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(lData?.inventoryLocations || []).map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{l.name}</td>
                  <td className="px-5 py-3.5">{l.description || "-"}</td>
                  {canDelete && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(l.id, l.name)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Location"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {(lData?.inventoryLocations || []).length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center py-8 text-slate-400">
                    No inventory locations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {activeTab === "hospitals" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Customer Code</th>
                <th className="px-5 py-3">Hospital Name</th>
                <th className="px-5 py-3">Address</th>
                <th className="px-5 py-3">Phone</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(hData?.hospitals || []).map((h) => (
                <tr key={h.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{h.customerCode}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{h.name}</td>
                  <td className="px-5 py-3.5">{h.address || "-"}</td>
                  <td className="px-5 py-3.5">{h.phone || "-"}</td>
                  {canDelete && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(h.id, h.name)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Hospital"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {(hData?.hospitals || []).length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    No hospitals found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {activeTab === "salesReps" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Username</th>
                <th className="px-5 py-3">Status</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(rData?.users || []).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {r.firstName} {r.lastName}
                  </td>
                  <td className="px-5 py-3.5">{r.email}</td>
                  <td className="px-5 py-3.5">{r.username || "-"}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${r.active === true ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {r.active === true ? "Active" : r.active === false ? "Inactive" : "Unknown"}
                    </span>
                  </td>
                  {canDelete && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(r.id, `${r.firstName} ${r.lastName}`)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Sales Rep"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {(rData?.users || []).length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    No sales reps found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Entity Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Add New {tabs.find((t) => t.id === activeTab)?.label.slice(0, -1)}
              </h3>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              // Announced by screen readers as soon as it appears
              <div role="alert" className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddEntity} className="p-6 space-y-4">
              {activeTab === "manufacturers" && (
                <>
                  <div>
                    <label className={labelClass}>Name *</label>
                    <input
                      type="text"
                      required
                      value={mName}
                      onChange={(e) => setMName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Country</label>
                    <input
                      type="text"
                      value={mCountry}
                      onChange={(e) => setMCountry(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      value={mEmail}
                      onChange={(e) => setMEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input
                      type="text"
                      value={mPhone}
                      onChange={(e) => setMPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {activeTab === "suppliers" && (
                <>
                  <div>
                    <label className={labelClass}>Supplier Name *</label>
                    <input
                      type="text"
                      required
                      value={sName}
                      onChange={(e) => setSName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Manufacturer</label>
                    <select
                      value={sManufacturerId}
                      onChange={(e) => setSManufacturerId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select manufacturer (optional)...</option>
                      {(mData?.manufacturers || []).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Currency</label>
                    <input
                      type="text"
                      value={sCurrency}
                      onChange={(e) => setSCurrency(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      value={sEmail}
                      onChange={(e) => setSEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input
                      type="text"
                      value={sPhone}
                      onChange={(e) => setSPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {activeTab === "locations" && (
                <>
                  <div>
                    <label className={labelClass}>Location Name *</label>
                    <input
                      type="text"
                      required
                      value={lName}
                      onChange={(e) => setLName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Description</label>
                    <input
                      type="text"
                      value={lDescription}
                      onChange={(e) => setLDescription(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {activeTab === "hospitals" && (
                <>
                  <div>
                    <label className={labelClass}>Customer Code *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HOSP-001"
                      value={hCode}
                      onChange={(e) => setHCode(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Hospital Name *</label>
                    <input
                      type="text"
                      required
                      value={hName}
                      onChange={(e) => setHName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Address</label>
                    <input
                      type="text"
                      value={hAddress}
                      onChange={(e) => setHAddress(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input
                      type="text"
                      value={hPhone}
                      onChange={(e) => setHPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      value={hEmail}
                      onChange={(e) => setHEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50"
                  style={{ background: "var(--ih-blue)" }}
                >
                  Save Entity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
