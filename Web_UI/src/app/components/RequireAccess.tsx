import { Link, Outlet, useLocation } from "react-router";
import { ShieldAlert } from "lucide-react";
import { canAccess, useRole } from "../access";

// Opens a page only for the roles allowed it, so typing a page's address never gets round a hidden menu entry
export default function RequireAccess() {
  const role = useRole();
  const { pathname } = useLocation();

  if (canAccess(pathname, role)) {
    return <Outlet />;
  }

  return (
    <div className="p-6">
      <div role="alert" className="max-w-lg mx-auto mt-16 bg-white rounded-xl border border-slate-200 p-6 text-center space-y-3">
        <ShieldAlert size={28} className="mx-auto text-amber-500" />
        <h1 className="text-lg font-semibold text-slate-900">You don't have access to this page.</h1>
        <p className="text-sm text-slate-500">Your role doesn't include this page.</p>
        <Link to="/dashboard" className="inline-block text-sm font-medium text-blue-600 hover:text-blue-700">
          Go to the Dashboard
        </Link>
      </div>
    </div>
  );
}
