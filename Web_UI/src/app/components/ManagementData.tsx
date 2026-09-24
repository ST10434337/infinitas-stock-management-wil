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
  useCreateSalesRepUser,
  useDeleteUserRecord,
} from "@dataconnect/generated/react";

type TabType = "manufacturers" | "suppliers" | "locations" | "hospitals" | "salesReps";

export default function ManagementData() {
  const [activeTab, setActiveTab] = useState<TabType>("manufacturers");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);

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

  const [uFirstName, setUFirstName] = useState("");
  const [uLastName, setULastName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uUsername, setUUsername] = useState("");

  // Queries
  const { data: mData, refetch: refetchM } = useListManufacturers();
  const { data: sData, refetch: refetchS } = useListSuppliers();
  const { data: lData, refetch: refetchL } = useListInventoryLocations();
  const { data: hData, refetch: refetchH } = useListHospitals();
  const { data: rData, refetch: refetchR } = useListSalesReps();

  // Mutations
  const { mutateAsync: createManufacturer } = useCreateManufacturerRecord();
  const { mutateAsync: deleteManufacturer } = useDeleteManufacturerRecord();

  const { mutateAsync: createSupplier } = useCreateSupplierRecord();
  const { mutateAsync: deleteSupplier } = useDeleteSupplierRecord();

  const { mutateAsync: createLocation } = useCreateLocationRecord();
  const { mutateAsync: deleteLocation } = useDeleteLocationRecord();

  const { mutateAsync: createHospital } = useCreateHospitalRecord();
  const { mutateAsync: deleteHospital } = useDeleteHospitalRecord();

  const { mutateAsync: createSalesRep } = useCreateSalesRepUser();
  const { mutateAsync: deleteUser } = useDeleteUserRecord();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleError = (err: any) => {
    console.error("Management Data Error:", err);
    setErrorMessage(err?.message || "An unexpected error occurred.");
    setTimeout(() => setErrorMessage(null), 4000);
  };

  // Handlers for Adding Entities
  const handleAddEntity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (activeTab === "manufacturers") {
        await createManufacturer({
          name: mName,
          country: mCountry || undefined,
          email: mEmail || undefined,
          phone: mPhone || undefined,
        });
        showToast("Manufacturer added successfully!");
        refetchM();
      } else if (activeTab === "suppliers") {
        await createSupplier({
          name: sName,
          manufacturerId: sManufacturerId || undefined,
          email: sEmail || undefined,
          phone: sPhone || undefined,
          currency: sCurrency || undefined,
        });
        showToast("Supplier added successfully!");
        refetchS();
      } else if (activeTab === "locations") {
        await createLocation({
          name: lName,
          description: lDescription || undefined,
        });
        showToast("Location added successfully!");
        refetchL();
      } else if (activeTab === "hospitals") {
        await createHospital({
          customerCode: hCode,
          name: hName,
          address: hAddress || undefined,
          phone: hPhone || undefined,
          email: hEmail || undefined,
        });
        showToast("Hospital added successfully!");
        refetchH();
      } else if (activeTab === "salesReps") {
        const id = `user-${Date.now()}`;
        await createSalesRep({
          id,
          firstName: uFirstName,
          lastName: uLastName,
          email: uEmail,
          username: uUsername || undefined,
        });
        showToast("Sales Rep added successfully!");
        refetchR();
      }

      setShowModal(false);
      resetForms();
    } catch (err) {
      handleError(err);
    }
  };

  const resetForms = () => {
    setMName(""); setMCountry(""); setMEmail(""); setMPhone("");
    setSName(""); setSManufacturerId(""); setSEmail(""); setSPhone(""); setSCurrency("ZAR");
    setLName(""); setLDescription("");
    setHCode(""); setHName(""); setHAddress(""); setHPhone(""); setHEmail("");
    setUFirstName(""); setULastName(""); setUEmail(""); setUUsername("");
  };

  // Handlers for Deleting Entities
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) {
      return;
    }
    try {
      if (activeTab === "manufacturers") {
        await deleteManufacturer({ id });
        showToast(`Manufacturer "${name}" deleted.`);
        refetchM();
      } else if (activeTab === "suppliers") {
        await deleteSupplier({ id });
        showToast(`Supplier "${name}" deleted.`);
        refetchS();
      } else if (activeTab === "locations") {
        await deleteLocation({ id });
        showToast(`Location "${name}" deleted.`);
        refetchL();
      } else if (activeTab === "hospitals") {
        await deleteHospital({ id });
        showToast(`Hospital "${name}" deleted.`);
        refetchH();
      } else if (activeTab === "salesReps") {
        await deleteUser({ id });
        showToast(`Sales Rep "${name}" deleted.`);
        refetchR();
      }
    } catch (err) {
      handleError(err);
    }
  };

  const tabs = [
    { id: "manufacturers", label: "Manufacturers", icon: Building2 },
    { id: "suppliers", label: "Suppliers", icon: Truck },
    { id: "locations", label: "Locations", icon: MapPin },
    { id: "hospitals", label: "Hospitals", icon: HospitalIcon },
    { id: "salesReps", label: "Sales Reps", icon: UserCheck },
  ];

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
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl shadow-lg text-sm font-medium">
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
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-colors"
          style={{ background: "var(--ih-blue)" }}
        >
          <Plus size={16} />
          Add New {tabs.find((t) => t.id === activeTab)?.label.slice(0, -1) || "Item"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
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

      {/* Main Table / Grid */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {activeTab === "manufacturers" && (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Country</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(mData?.manufacturers || []).map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{m.name}</td>
                  <td className="px-5 py-3.5">{m.name || "-"}</td>
                  <td className="px-5 py-3.5">{m.country || "-"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(m.id, m.name)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Manufacturer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(sData?.suppliers || []).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{s.name}</td>
                  <td className="px-5 py-3.5">{s.manufacturer?.name || "-"}</td>
                  <td className="px-5 py-3.5">{s.currency || "ZAR"}</td>
                  <td className="px-5 py-3.5">{s.email || "-"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(s.id, s.name)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Supplier"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(lData?.inventoryLocations || []).map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{l.name}</td>
                  <td className="px-5 py-3.5">{l.description || "-"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(l.id, l.name)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Location"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(hData?.hospitals || []).map((h) => (
                <tr key={h.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{h.customerCode}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{h.name}</td>
                  <td className="px-5 py-3.5">{h.address || "-"}</td>
                  <td className="px-5 py-3.5">{h.phone || "-"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(h.id, h.name)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Hospital"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
                <th className="px-5 py-3 text-right">Actions</th>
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
                    <span className="px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full">
                      Active
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(r.id, `${r.firstName} ${r.lastName}`)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Sales Rep"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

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

              {activeTab === "salesReps" && (
                <>
                  <div>
                    <label className={labelClass}>First Name *</label>
                    <input
                      type="text"
                      required
                      value={uFirstName}
                      onChange={(e) => setUFirstName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Last Name *</label>
                    <input
                      type="text"
                      required
                      value={uLastName}
                      onChange={(e) => setULastName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email *</label>
                    <input
                      type="email"
                      required
                      value={uEmail}
                      onChange={(e) => setUEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Username</label>
                    <input
                      type="text"
                      value={uUsername}
                      onChange={(e) => setUUsername(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors"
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
