import { useState } from "react";
import { Search, Plus, Edit, Trash2, Shield, ChevronDown } from "lucide-react";
import { usersData } from "../data/mockData";

type User = typeof usersData[0];

function RoleBadge({ role }: { role: User["role"] }) {
  const colors: Record<string, string> = {
    "Administrator": "bg-violet-50 text-violet-700 border-violet-200",
    "Manager": "bg-blue-50 text-blue-700 border-blue-200",
    "Sales Representative": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Inventory Clerk": "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${colors[role] || "bg-slate-50 text-slate-700 border-slate-200"}`}>
      {role}
    </span>
  );
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function getAvatarColor(name: string) {
  const colors = ["#1a56a4", "#16a34a", "#7c3aed", "#d97706", "#0891b2", "#be185d"];
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) % colors.length;
  return colors[Math.abs(hash) % colors.length];
}

export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredData = usersData.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || user.role === roleFilter;
    const matchesStatus = statusFilter === "All" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const roleStats = {
    "Administrator": usersData.filter((u) => u.role === "Administrator").length,
    "Sales Representative": usersData.filter((u) => u.role === "Sales Representative").length,
    "Inventory Clerk": usersData.filter((u) => u.role === "Inventory Clerk").length,
    "Manager": usersData.filter((u) => u.role === "Manager").length,
  };

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">User Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage system users, roles, and access permissions</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white rounded-lg transition-colors"
          style={{ background: "var(--ih-blue)" }}
        >
          <Plus size={15} />
          Add User
        </button>
      </div>

      {/* Role Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(roleStats).map(([role, count]) => {
          const colors: Record<string, string> = {
            "Administrator": "text-violet-700 bg-violet-50 border-violet-200",
            "Manager": "text-blue-700 bg-blue-50 border-blue-200",
            "Sales Representative": "text-emerald-700 bg-emerald-50 border-emerald-200",
            "Inventory Clerk": "text-amber-700 bg-amber-50 border-amber-200",
          };
          return (
            <div key={role} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${colors[role]?.split(" ").slice(1).join(" ")}`}>
                <Shield size={16} className={colors[role]?.split(" ")[0]} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{count}</p>
              <p className="text-xs text-slate-500 mt-0.5">{role}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900 placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">All Roles</option>
              <option value="Administrator">Administrator</option>
              <option value="Sales Representative">Sales Representative</option>
              <option value="Inventory Clerk">Inventory Clerk</option>
              <option value="Manager">Manager</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Last Login</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: getAvatarColor(user.name) }}
                      >
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-600">{user.email}</td>
                  <td className="px-4 py-3.5">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`} />
                      <span className={`text-xs font-medium ${user.status === "Active" ? "text-emerald-700" : "text-slate-500"}`}>
                        {user.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {new Date(user.lastLogin).toLocaleString("en-ZA")}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Edit User">
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(user)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing <span className="font-medium text-slate-700">{filteredData.length}</span> of{" "}
            <span className="font-medium text-slate-700">{usersData.length}</span> users
          </p>
        </div>
      </div>

      {/* Role Permissions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Role Permissions Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-2 pr-4 text-left font-semibold text-slate-500">Permission</th>
                {["Administrator", "Manager", "Sales Rep", "Inventory Clerk"].map(r => (
                  <th key={r} className="py-2 px-4 text-center font-semibold text-slate-500">{r}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[
                ["Full System Access", true, false, false, false],
                ["User Management", true, false, false, false],
                ["View All Data", true, true, false, false],
                ["Approve Orders", true, true, false, false],
                ["Create Orders", true, true, true, false],
                ["Manage Quotations", true, true, true, false],
                ["Update Inventory", true, true, false, true],
                ["Barcode Scanning", true, true, false, true],
                ["View Reports", true, true, true, true],
              ].map(([label, ...perms]) => (
                <tr key={label as string}>
                  <td className="py-2.5 pr-4 text-slate-700 font-medium">{label}</td>
                  {perms.map((p, i) => (
                    <td key={i} className="py-2.5 px-4 text-center">
                      {p ? (
                        <span className="text-emerald-600 font-bold">✓</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">Delete User Account</h3>
                <p className="text-sm text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-slate-700 mb-6">
              Are you sure you want to delete <span className="font-semibold">{deleteConfirm.name}</span> ({deleteConfirm.email})?
              Their account will be permanently removed and they will lose all access to the system.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 px-4 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-base font-semibold text-slate-900 mb-5">Add New User</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Full Name</label>
                <input type="text" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50" placeholder="First and last name" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Email Address</label>
                <input type="email" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50" placeholder="user@infinitashealth.co.za" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Role</label>
                <div className="relative">
                  <select className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50 appearance-none pr-10">
                    <option value="">Select a role</option>
                    <option>Administrator</option>
                    <option>Manager</option>
                    <option>Sales Representative</option>
                    <option>Inventory Clerk</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 px-4 text-white text-sm font-medium rounded-lg transition-colors"
                style={{ background: "var(--ih-blue)" }}
              >
                Create User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
