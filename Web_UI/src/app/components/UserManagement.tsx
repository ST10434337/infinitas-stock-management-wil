import { useState } from "react";
import {
  Search,
  Edit,
  Shield,
  ChevronDown,
  Power,
  X,
  UserPlus,
} from "lucide-react";

import {
  useGetCurrentUser,
  useListUsers,
  useUpdateUserStatus,
  useUpdateUserRole,
  useUpdateUser,
  useCreateUser,
} from "@dataconnect/generated/react";

import type {
  ListUsersData
} from "@dataconnect/generated";
import { UserRole } from "@dataconnect/generated";

type User = ListUsersData["users"][number];

type RoleLabel =
  | "Administrator"
  | "Manager"
  | "Sales Representative"
  | "Inventory Clerk"
  | "Supplier Coordinator";

const roleLabels: Record<UserRole, RoleLabel> = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  SALES_REP: "Sales Representative",
  INVENTORY_CLERK: "Inventory Clerk",
  SUPPLIER_COORDINATOR: "Supplier Coordinator",
};

const roleValues: UserRole[] = [
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.SALES_REP,
  UserRole.INVENTORY_CLERK,
  UserRole.SUPPLIER_COORDINATOR,
];

function RoleBadge({ role }: { role: UserRole }) {
  const colors: Record<string, string> = {
    ADMIN:
      "bg-violet-50 text-violet-700 border-violet-200",
    MANAGER:
      "bg-blue-50 text-blue-700 border-blue-200",
    SALES_REP:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    INVENTORY_CLERK:
      "bg-amber-50 text-amber-700 border-amber-200",
    SUPPLIER_COORDINATOR:
      "bg-cyan-50 text-cyan-700 border-cyan-200",
  };

  const badgeClass = colors[role] ?? "bg-slate-50 text-slate-700 border-slate-200";
  const label = roleLabels[role] ?? String(role ?? "User");

  return (
    <span
      className={`px-2 py-0.5 text-xs font-medium rounded-full border ${badgeClass}`}
    >
      {label}
    </span>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name: string) {
  const colors = [
    "#1a56a4",
    "#16a34a",
    "#7c3aed",
    "#d97706",
    "#0891b2",
    "#be185d",
  ];

  let hash = 0;

  for (const character of name) {
    hash =
      (hash * 31 + character.charCodeAt(0)) %
      colors.length;
  }

  return colors[Math.abs(hash) % colors.length];
}

export default function UserManagement() {
  const [searchTerm, setSearchTerm] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [statusConfirm, setStatusConfirm] =
    useState<User | null>(null);

  const [editUser, setEditUser] =
    useState<User | null>(null);

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [createFirstName, setCreateFirstName] = useState("");
  const [createLastName, setCreateLastName] = useState("");
  const [createUsername, setCreateUsername] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createRole, setCreateRole] = useState<UserRole>(UserRole.SALES_REP);
  const [createError, setCreateError] = useState("");

  const {
    data: currentUserData,
  } = useGetCurrentUser();

  const {
    data: usersData,
    isLoading,
    error,
  } = useListUsers();

  console.log("[DEBUG UserManagement] usersData:", usersData, "isLoading:", isLoading, "error:", error);

  const users: User[] =
    usersData?.users ?? [];

  const updateUserStatus =
    useUpdateUserStatus();

  const updateUserRole =
    useUpdateUserRole();

  const updateUser =
    useUpdateUser();

  const createUser =
    useCreateUser();

  const currentUser =
    currentUserData?.users?.[0];

  const filteredData = users.filter((user) => {
    const firstName = user?.firstName ?? "";
    const lastName = user?.lastName ?? "";
    const email = user?.email ?? "";
    const username = user?.username ?? "";
    const fullName = `${firstName} ${lastName}`.trim();

    const matchesSearch =
      fullName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      email
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      username
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesRole =
      roleFilter === "All" ||
      user?.role === roleFilter;

    const userStatus = user?.active
      ? "Active"
      : "Inactive";

    const matchesStatus =
      statusFilter === "All" ||
      userStatus === statusFilter;

    return (
      matchesSearch &&
      matchesRole &&
      matchesStatus
    );
  });

  const roleStats = {
    ADMIN: users.filter(
      (user) => user.role === "ADMIN"
    ).length,

    MANAGER: users.filter(
      (user) => user.role === "MANAGER"
    ).length,

    SALES_REP: users.filter(
      (user) => user.role === "SALES_REP"
    ).length,

    INVENTORY_CLERK: users.filter(
      (user) =>
        user.role === "INVENTORY_CLERK"
    ).length,

    SUPPLIER_COORDINATOR: users.filter(
      (user) =>
        user.role ===
        "SUPPLIER_COORDINATOR"
    ).length,
  };

  const roleStatConfig: Record<
    UserRole,
    {
      text: string;
      bg: string;
    }
  > = {
    ADMIN: {
      text: "text-violet-700",
      bg: "bg-violet-50",
    },

    MANAGER: {
      text: "text-blue-700",
      bg: "bg-blue-50",
    },

    SALES_REP: {
      text: "text-emerald-700",
      bg: "bg-emerald-50",
    },

    INVENTORY_CLERK: {
      text: "text-amber-700",
      bg: "bg-amber-50",
    },

    SUPPLIER_COORDINATOR: {
      text: "text-cyan-700",
      bg: "bg-cyan-50",
    },
  };

  const handleStatusChange = () => {
    if (!statusConfirm) return;

    updateUserStatus.mutate(
      {
        id: statusConfirm.id,
        active: !statusConfirm.active,
      },
      {
        onSuccess: () => {
          setStatusConfirm(null);
        },
      }
    );
  };

  const handleRoleChange = (
    id: string,
    role: UserRole
  ) => {
    updateUserRole.mutate({
      id,
      role,
    });
  };

  const handleUserUpdate = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editUser) return;

    const formData =
      new FormData(event.currentTarget);

    updateUser.mutate(
      {
        id: editUser.id,
        firstName:
          String(
            formData.get("firstName")
          ),
        lastName:
          String(
            formData.get("lastName")
          ),
        username:
          String(
            formData.get("username")
          ) || null,
        email:
          String(
            formData.get("email")
          ),
      },
      {
        onSuccess: () => {
          setEditUser(null);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div
        className="p-6 text-slate-500"
        style={{
          background: "var(--ih-bg)",
        }}
      >
        Loading users...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-6 text-red-600"
        style={{
          background: "var(--ih-bg)",
        }}
      >
        Failed to load users.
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
            User Management
          </h1>

          <p className="text-sm text-slate-500 mt-0.5">
            Manage system users, roles, and access permissions
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            <UserPlus size={16} />
            Create New User
          </button>

          {currentUser && (
            <div className="text-right border-l border-slate-200 pl-4">
              <p className="text-xs text-slate-500">
                Signed in as
              </p>

              <p className="text-sm font-medium text-slate-900">
                {currentUser.firstName}{" "}
                {currentUser.lastName}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Role Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {roleValues.map((role) => {
          const config =
            roleStatConfig[role];

          return (
            <div
              key={role}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${config.bg}`}
              >
                <Shield
                  size={16}
                  className={config.text}
                />
              </div>

              <p className="text-2xl font-bold text-slate-900">
                {roleStats[role]}
              </p>

              <p className="text-xs text-slate-500 mt-0.5">
                {roleLabels[role]}
              </p>
            </div>
          );
        })}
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
              placeholder="Search by name, username, or email…"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50 text-slate-900 placeholder-slate-400"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value)
              }
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
            >
              <option value="All">
                All Roles
              </option>

              {roleValues.map((role) => (
                <option
                  key={role}
                  value={role}
                >
                  {roleLabels[role]}
                </option>
              ))}
            </select>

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

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  User
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Email
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Role
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Created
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
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-400"
                  >
                    No users match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((user) => {
                  const fullName =
                    `${user.firstName} ${user.lastName}`;

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{
                              background:
                                getAvatarColor(
                                  fullName
                                ),
                            }}
                          >
                            {getInitials(
                              fullName
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {fullName}
                            </p>

                            {user.username && (
                              <p className="text-xs text-slate-500">
                                @
                                {
                                  user.username
                                }
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        {user.email}
                      </td>

                      <td className="px-4 py-3.5">
                        <RoleBadge
                          role={user.role}
                        />
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              user.active
                                ? "bg-emerald-500"
                                : "bg-slate-300"
                            }`}
                          />

                          <span
                            className={`text-xs font-medium ${
                              user.active
                                ? "text-emerald-700"
                                : "text-slate-500"
                            }`}
                          >
                            {user.active
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {user?.createdAt && !isNaN(new Date(user.createdAt).getTime())
                          ? new Date(user.createdAt).toLocaleDateString("en-ZA")
                          : "—"}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              setEditUser(
                                user
                              )
                            }
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="Edit User"
                          >
                            <Edit
                              size={14}
                            />
                          </button>

                          <button
                            onClick={() =>
                              setStatusConfirm(
                                user
                              )
                            }
                            className={`p-1.5 rounded-md transition-colors ${
                              user.active
                                ? "text-red-500 hover:bg-red-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={
                              user.active
                                ? "Deactivate User"
                                : "Activate User"
                            }
                          >
                            <Power
                              size={14}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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
              {users.length}
            </span>{" "}
            users
          </p>
        </div>
      </div>

      {/* Role Permissions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">
          Role Permissions Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-2 pr-4 text-left font-semibold text-slate-500">
                  Permission
                </th>

                {[
                  "Administrator",
                  "Manager",
                  "Sales Rep",
                  "Inventory Clerk",
                  "Supplier Coordinator",
                ].map((role) => (
                  <th
                    key={role}
                    className="py-2 px-4 text-center font-semibold text-slate-500"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {[
                [
                  "Full System Access",
                  true,
                  false,
                  false,
                  false,
                  false,
                ],
                [
                  "User Management",
                  true,
                  false,
                  false,
                  false,
                  false,
                ],
                [
                  "View All Data",
                  true,
                  true,
                  false,
                  false,
                  false,
                ],
                [
                  "Approve Orders",
                  true,
                  true,
                  false,
                  false,
                  false,
                ],
                [
                  "Create Orders",
                  true,
                  true,
                  true,
                  false,
                  false,
                ],
                [
                  "Manage Quotations",
                  true,
                  true,
                  true,
                  false,
                  false,
                ],
                [
                  "Update Inventory",
                  true,
                  true,
                  false,
                  true,
                  false,
                ],
                [
                  "Barcode Scanning",
                  true,
                  true,
                  false,
                  true,
                  false,
                ],
                [
                  "Manage Suppliers",
                  true,
                  true,
                  false,
                  false,
                  true,
                ],
                [
                  "View Reports",
                  true,
                  true,
                  true,
                  true,
                  true,
                ],
              ].map(
                ([label, ...perms]) => (
                  <tr
                    key={
                      label as string
                    }
                  >
                    <td className="py-2.5 pr-4 text-slate-700 font-medium">
                      {label}
                    </td>

                    {perms.map(
                      (permission, index) => (
                        <td
                          key={index}
                          className="py-2.5 px-4 text-center"
                        >
                          {permission ? (
                            <span className="text-emerald-600 font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="text-slate-300">
                              —
                            </span>
                          )}
                        </td>
                      )
                    )}
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activate / Deactivate Modal */}
      {statusConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    statusConfirm.active
                      ? "bg-red-100"
                      : "bg-emerald-100"
                  }`}
                >
                  <Power
                    size={18}
                    className={
                      statusConfirm.active
                        ? "text-red-600"
                        : "text-emerald-600"
                    }
                  />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {statusConfirm.active
                      ? "Deactivate User"
                      : "Activate User"}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {statusConfirm.active
                      ? "The user will lose access to the system."
                      : "The user will regain access to the system."}
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  setStatusConfirm(
                    null
                  )
                }
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-slate-700 mb-6">
              Are you sure you want to{" "}
              {statusConfirm.active
                ? "deactivate"
                : "activate"}{" "}
              <span className="font-semibold">
                {
                  statusConfirm.firstName
                }{" "}
                {
                  statusConfirm.lastName
                }
              </span>
              ?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() =>
                  setStatusConfirm(
                    null
                  )
                }
                className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={
                  handleStatusChange
                }
                disabled={
                  updateUserStatus.isPending
                }
                className={`flex-1 py-2.5 px-4 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 ${
                  statusConfirm.active
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {updateUserStatus.isPending
                  ? "Updating..."
                  : statusConfirm.active
                  ? "Deactivate"
                  : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-slate-900">
                Create New User
              </h3>

              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {createError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {createError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCreateError("");

                createUser.mutate(
                  {
                    firstName: createFirstName,
                    lastName: createLastName,
                    username: createUsername.trim() || null,
                    email: createEmail,
                    role: createRole,
                  },
                  {
                    onSuccess: () => {
                      setShowCreateModal(false);
                      setCreateFirstName("");
                      setCreateLastName("");
                      setCreateUsername("");
                      setCreateEmail("");
                      setCreateRole(UserRole.SALES_REP);
                    },
                    onError: (err) => {
                      setCreateError(err.message || "Failed to create user.");
                    },
                  }
                );
              }}
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      First Name *
                    </label>
                    <input
                      value={createFirstName}
                      onChange={(e) => setCreateFirstName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                      placeholder="Jane"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Last Name *
                    </label>
                    <input
                      value={createLastName}
                      onChange={(e) => setCreateLastName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                      placeholder="Smith"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Username
                  </label>
                  <input
                    value={createUsername}
                    onChange={(e) => setCreateUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                    placeholder="janesmith"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                    placeholder="jane@infinitashealth.co.za"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Role *
                  </label>
                  <div className="relative">
                    <select
                      value={createRole}
                      onChange={(e) => setCreateRole(e.target.value as UserRole)}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50 appearance-none pr-10"
                    >
                      {roleValues.map((role) => (
                        <option key={role} value={role}>
                          {roleLabels[role]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createUser.isPending}
                  className="flex-1 py-2.5 px-4 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  style={{ background: "var(--ih-blue)" }}
                >
                  {createUser.isPending ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-slate-900">
                Edit User
              </h3>

              <button
                onClick={() =>
                  setEditUser(null)
                }
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={
                handleUserUpdate
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      First Name
                    </label>

                    <input
                      name="firstName"
                      defaultValue={
                        editUser.firstName
                      }
                      required
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Last Name
                    </label>

                    <input
                      name="lastName"
                      defaultValue={
                        editUser.lastName
                      }
                      required
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Username
                  </label>

                  <input
                    name="username"
                    defaultValue={
                      editUser.username ??
                      ""
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    defaultValue={
                      editUser.email
                    }
                    required
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Role
                  </label>

                  <div className="relative">
                    <select
                      value={
                        editUser.role
                      }
                      onChange={(e) => {
                        const role =
                          e.target
                            .value as UserRole;

                        handleRoleChange(
                          editUser.id,
                          role
                        );

                        setEditUser(
                          {
                            ...editUser,
                            role,
                          }
                        );
                      }}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50 appearance-none pr-10"
                    >
                      {roleValues.map(
                        (role) => (
                          <option
                            key={role}
                            value={role}
                          >
                            {
                              roleLabels[
                                role
                              ]
                            }
                          </option>
                        )
                      )}
                    </select>

                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() =>
                    setEditUser(null)
                  }
                  className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    updateUser.isPending
                  }
                  className="flex-1 py-2.5 px-4 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  style={{
                    background:
                      "var(--ih-blue)",
                  }}
                >
                  {updateUser.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}