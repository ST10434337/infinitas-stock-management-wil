import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
} from "@dataconnect/generated/react";

import type {
  ListUsersData
} from "@dataconnect/generated";
import { listUsers, listSalesReps, listSalesRepsRef, UserRole } from "@dataconnect/generated";
import { can, canManageTab, canViewTab, MANAGEMENT_TABS, PERMISSIONS } from "../access";
import { QueryFetchPolicy } from "firebase/data-connect";
import { createUser } from "../../services/userService";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";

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
  const queryClient = useQueryClient();
  const [refreshWarning, setRefreshWarning] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [statusConfirm, setStatusConfirm] =
    useState<User | null>(null);

  const [statusError, setStatusError] =
    useState("");

  const [editUser, setEditUser] =
    useState<User | null>(null);

  // The role picked in the Edit pop-up, which is only saved by Save Changes
  const [editRole, setEditRole] =
    useState<UserRole>(UserRole.SALES_REP);

  const [editError, setEditError] =
    useState("");

  const {
    data: currentUserData,
  } = useGetCurrentUser();

  const {
    data: usersData,
    isLoading,
    error,
    refetch,
  } = useListUsers();

  // The page shows a short message, so the real error is logged
  useEffect(() => {
    if (error) console.error("Failed to load users:", error);
  }, [error]);

  // Turned off, since it printed every user's name and email to the browser console
  // console.log("[DEBUG UserManagement] usersData:", usersData, "isLoading:", isLoading, "error:", error);

  const users: User[] =
    usersData?.users ?? [];

  const updateUserStatus =
    useUpdateUserStatus();

  const updateUserRole =
    useUpdateUserRole();

  const updateUser =
    useUpdateUser();

  const currentUser =
    currentUserData?.users?.[0];
  const canCreateUser = currentUser?.active && can(PERMISSIONS.userManagement, currentUser.role);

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

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadUsers = async () => {
    try {
      await listUsers({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
      return true;
    } catch (err) {
      // A failed reload keeps the current list, and must never look like the save itself failed
      console.error("Failed to reload users:", err);
      return false;
    }
  };

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canCreateUser || isCreating) return;

    // Read the submitted fields by name from the form (MDN Web Docs, n.d.)b
    const form = new FormData(event.currentTarget);
    const firstName = String(form.get("firstName") ?? "").trim();
    const lastName = String(form.get("lastName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    const role = String(form.get("role")) as UserRole;
    if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || password.length < 6 || !roleValues.includes(role)) {
      setCreateError("Enter a name, surname, valid email, password of at least 6 characters, and a valid role.");
      return;
    }

    setIsCreating(true);
    setCreateError("");
    setRefreshWarning("");
    try {
      await createUser({
        firstName, lastName, email, password, role,
        username: String(form.get("username") ?? "").trim() || null,
      });
    } catch (err) {
      // Never log the form/password. Show familiar Auth errors (Firebase, n.d.) and clean service messages.
      const error = err as { code?: string; message?: string };
      const messages: Record<string, string> = {
        "auth/email-already-in-use": "Email address is already in use.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password should be at least 6 characters.",
        "auth/password-does-not-meet-requirements": "The password does not meet the password requirements.",
        "auth/network-request-failed": "Check your internet connection and try again.",
      };
      setCreateError(messages[error.code ?? ""] ?? (!error.code && error.message ? error.message : "Could not create the user. Please try again."));
      setIsCreating(false);
      return;
    }

    setCreateOpen(false);
    await Promise.all([
      reloadUsers().then((refreshed) => {
        if (!refreshed) setRefreshWarning("User created, but the user list could not be refreshed. Reload the page to see the new user.");
      }),
      (async () => {
        // Refresh the separate Sales Reps query, or mark it stale if that fails (TanStack, n.d.)
        const queryKey = [listSalesRepsRef.operationName];
        try {
          const result = await listSalesReps({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
          queryClient.setQueriesData({ queryKey }, result.data);
        } catch {
          await queryClient.invalidateQueries({ queryKey, refetchType: "none" });
          setRefreshWarning("User created, but the Sales Reps list could not be refreshed. Open Management Data and retry refreshing the list.");
        }
      })(),
    ]);
    setIsCreating(false);
  };

  const handleStatusChange = async () => {
    if (!statusConfirm) return;

    setStatusError("");
    setRefreshWarning("");

    try {
      const result = await updateUserStatus.mutateAsync({
        id: statusConfirm.id,
        active: !statusConfirm.active,
      });

      // An empty result means no user had that id, so nothing was saved
      if (!result?.user_update) {
        throw new Error("The user no longer exists.");
      }
    } catch (err) {
      // The pop-up stays open with a clean message, and the real error is logged
      console.error("Failed to update user status:", err);
      setStatusError("Could not save the changes. Please try again.");
      return;
    }

    setStatusConfirm(null);
    // Management Data is a different query over the same users, so refresh its cache too.
    const reloadSalesReps = async () => {
      const queryKey = [listSalesRepsRef.operationName];
      try {
        const result = await listSalesReps({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
        // Update existing observers of the separate Sales Reps query (TanStack, n.d.).
        queryClient.setQueriesData({ queryKey }, result.data);
      } catch (err) {
        console.error("Failed to reload sales reps:", err);
        await queryClient.invalidateQueries({ queryKey, refetchType: "none" });
        setRefreshWarning("Status saved, but the Sales Reps list could not be refreshed. Open Management Data and retry refreshing the list.");
      }
    };
    await Promise.all([reloadUsers(), reloadSalesReps()]);
  };

  // Opens the Edit pop-up with the user's current role selected
  const openEdit = (user: User) => {
    setEditUser(user);
    setEditRole(user.role);
    setEditError("");
  };

  const handleUserUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editUser) return;

    const formData =
      new FormData(event.currentTarget);

    const firstName = String(formData.get("firstName") ?? "").trim();
    const lastName = String(formData.get("lastName") ?? "").trim();

    // Spaces get past the fields' required check, so the trimmed names are checked here and nothing is sent
    if (!firstName || !lastName) {
      setEditError("Please enter a first name and last name.");
      return;
    }

    setEditError("");

    try {
      const result = await updateUser.mutateAsync({
        id: editUser.id,
        firstName,
        lastName,
        username: String(formData.get("username") ?? "").trim() || null,
        // Email is read-only here, since changing it wouldn't change the email the user signs in with
        email: editUser.email,
      });

      // An empty result means no user had that id, so nothing was saved
      if (!result?.user_update) {
        throw new Error("The user no longer exists.");
      }
    } catch (err) {
      // Nothing saved, so the pop-up stays open with what was entered
      console.error("Failed to update user details:", err);
      setEditError("Could not save the changes. Please try again.");
      return;
    }

    // The role is only saved when it was changed, and only once the details have saved
    if (editRole !== editUser.role) {
      try {
        const result = await updateUserRole.mutateAsync({
          id: editUser.id,
          role: editRole,
        });

        if (!result?.user_update) {
          throw new Error("The user no longer exists.");
        }
      } catch (err) {
        // The details did save, so the list is reloaded to show them, and the chosen role stays selected to try again
        console.error("Failed to update user role:", err);
        setEditError("The user details were saved, but the role could not be updated. Please try again.");
        await reloadUsers();
        return;
      }
    }

    setEditUser(null);
    await reloadUsers();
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
        {/* The server refuses anyone who isn't an active administrator with this message */}
        {error.message?.includes("Administrator access required")
          ? "Only administrators can manage users."
          : "Failed to load users."}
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
      {refreshWarning && (
        <div role="alert" className="p-3 rounded-lg bg-amber-50 text-amber-800 text-sm">{refreshWarning}</div>
      )}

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
          {canCreateUser && (
            <button
              type="button"
              disabled={isCreating}
              onClick={() => { setCreateError(""); setCreateOpen(true); }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-lg disabled:opacity-50"
              style={{ background: "var(--ih-blue)" }}
            >
              <UserPlus size={16} />
              Create User
            </button>
          )}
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
                              openEdit(user)
                            }
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="Edit User"
                          >
                            <Edit
                              size={14}
                            />
                          </button>

                          {/* Admins can't deactivate their own account, which the server also refuses */}
                          {user.id !== currentUser?.id && (
                            <button
                              onClick={() => {
                                // A message left over from another user's pop-up is cleared
                                setStatusError("");
                                setStatusConfirm(user);
                              }}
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
                          )}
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

      {/* Role Permissions, built from access.ts so the tables always show what is enforced */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Role Permissions Matrix
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-2 pr-4 text-left font-semibold text-slate-500">
                    Page / action
                  </th>
                  {roleValues.map((role) => (
                    <th key={role} className="py-2 px-4 text-center font-semibold text-slate-500">
                      {roleLabels[role]}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">
                {Object.values(PERMISSIONS).map((permission) => (
                  <tr key={permission.label}>
                    <td className="py-2.5 pr-4 text-slate-700 font-medium">
                      {permission.label}
                    </td>
                    {roleValues.map((role) => (
                      <td key={role} className="py-2.5 px-4 text-center">
                        {can(permission, role) ? (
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

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Management Data Tabs
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-2 pr-4 text-left font-semibold text-slate-500">
                    Tab
                  </th>
                  {roleValues.map((role) => (
                    <th key={role} className="py-2 px-4 text-center font-semibold text-slate-500">
                      {roleLabels[role]}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">
                {MANAGEMENT_TABS.map((rule) => (
                  <tr key={rule.tab}>
                    <td className="py-2.5 pr-4 text-slate-700 font-medium">
                      {rule.label}
                    </td>
                    {roleValues.map((role) => (
                      <td key={role} className="py-2.5 px-4 text-center">
                        {canManageTab(rule.tab, role) ? (
                          <span className="text-emerald-600 font-semibold">Manage</span>
                        ) : canViewTab(rule.tab, role) ? (
                          <span className="text-slate-600">View</span>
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
                aria-label="Close"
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

            {statusError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {statusError}
              </div>
            )}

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

      {/* Create User Modal (Radix UI, n.d.) */}
      {canCreateUser && (
        <Dialog open={createOpen} onOpenChange={(open) => { if (!isCreating) setCreateOpen(open); }}>
          <DialogContent className="bg-white rounded-2xl sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogTitle className="text-base text-slate-900">Create User</DialogTitle>
            <DialogDescription>Enter the new user's details and select their role.</DialogDescription>
            <form onSubmit={handleCreateUser}>
              {/* A disabled fieldset locks every field and button while saving (MDN Web Docs, n.d.)a */}
              <fieldset disabled={isCreating} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="create-firstName" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Name</label>
                    <input id="create-firstName" name="firstName" autoComplete="given-name" required className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                  </div>
                  <div>
                    <label htmlFor="create-lastName" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Surname</label>
                    <input id="create-lastName" name="lastName" autoComplete="family-name" required className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                  </div>
                </div>
                <div>
                  <label htmlFor="create-username" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Username (optional)</label>
                  <input id="create-username" name="username" autoComplete="off" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                </div>
                <div>
                  <label htmlFor="create-email" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Email</label>
                  <input id="create-email" name="email" type="email" autoComplete="off" required className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                </div>
                <div>
                  <label htmlFor="create-password" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Password</label>
                  <input id="create-password" name="password" type="password" autoComplete="new-password" minLength={6} required className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50" />
                  <p className="text-xs text-slate-500 mt-1">At least 6 characters.</p>
                </div>
                <div>
                  <label htmlFor="create-role" className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Role</label>
                  <select id="create-role" name="role" defaultValue={UserRole.SALES_REP} required className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50">
                    {roleValues.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                  </select>
                </div>
                {createError && <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">{createError}</div>}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setCreateOpen(false)} className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 px-4 text-white text-sm font-medium rounded-lg disabled:opacity-50" style={{ background: "var(--ih-blue)" }}>{isCreating ? "Creating..." : "Create User"}</button>
                </div>
              </fieldset>
            </form>
          </DialogContent>
        </Dialog>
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
                aria-label="Close"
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

                  {/* Read-only, since changing it here wouldn't change the email the user signs in with */}
                  <input
                    type="email"
                    name="email"
                    defaultValue={
                      editUser.email
                    }
                    readOnly
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-500 focus:outline-none bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Role
                  </label>

                  <div className="relative">
                    {/* Admins can't change their own role, which the server also refuses */}
                    <select
                      disabled={
                        editUser.id === currentUser?.id
                      }
                      value={editRole}
                      onChange={(e) =>
                        setEditRole(e.target.value as UserRole)
                      }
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

              {editError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {editError}
                </div>
              )}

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

// Firebase, n.d. @firebase/auth: AuthErrorCodes. [online] Available at: <https://firebase.google.com/docs/reference/js/auth.md#autherrorcodes> [Accessed 26 October 2026].
// MDN Web Docs, n.d.a. <fieldset> HTML field set element. [online] Available at: <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset> [Accessed 26 October 2026].
// MDN Web Docs, n.d.b. FormData: FormData() constructor. [online] Available at: <https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData> [Accessed 26 October 2026].
// Radix UI, n.d. Dialog. [online] Available at: <https://www.radix-ui.com/primitives/docs/components/dialog> [Accessed 26 October 2026].
// TanStack, n.d. QueryClient. [online] Available at: <https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient> [Accessed 26 October 2026].
