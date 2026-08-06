import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  DollarSign,
  TrendingUp,
  Users,
  MapPin,
  BarChart3,
  LogOut,
  Menu,
  X,
  Activity,
  Truck,
  RefreshCw,
  Bell,
  ChevronDown,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase/firebase";

const navSections = [
  {
    label: "OPERATIONS",
    items: [
      { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { path: "/inventory", label: "Inventory", icon: Package },
      { path: "/orders", label: "Orders", icon: ShoppingCart },
    ],
  },
  {
    label: "FINANCIAL",
    items: [
      { path: "/quotations", label: "Quotations", icon: FileText },
      { path: "/invoices", label: "Invoices", icon: DollarSign },
      { path: "/exchange-rate", label: "Exchange Rates", icon: RefreshCw },
    ],
  },
  {
    label: "TRACEABILITY",
    items: [
      { path: "/traceability", label: "Product Traceability", icon: Activity },
      { path: "/shipment-tracking", label: "Shipment Tracking", icon: Truck },
    ],
  },
  {
    label: "ANALYTICS",
    items: [
      { path: "/valuation-report", label: "Valuation Report", icon: BarChart3 },
    ],
  },
  {
    label: "ADMIN",
    items: [
      { path: "/user-management", label: "User Management", icon: Users },
    ],
  },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleLogout = async () => {
  try {
    await signOut(auth);
    navigate("/login");
  } catch (error) {
    console.error(error);
  }
  };

  const isActive = (path: string) =>
    location.pathname === path || (path !== "/dashboard" && location.pathname.startsWith(path + "/"));

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--ih-bg)" }}>
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 h-14 flex items-center justify-between px-4 z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 transition-colors"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <nav className="flex items-center gap-1 text-xs text-slate-500">
            <span className="text-slate-400">Infinitas Health</span>
            <span className="mx-1">/</span>
            <span className="text-slate-700 font-medium capitalize">
              {location.pathname.replace("/", "").replace("-", " ") || "Dashboard"}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Actions */}
          <Link
            to="/inventory/add"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-md transition-colors"
            style={{ background: "var(--ih-blue)" }}
          >
            <Plus size={14} />
            Add Item
          </Link>
          <Link
            to="/orders/create"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors"
          >
            <Plus size={14} />
            New Order
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-1.5 hover:bg-slate-100 rounded-md text-slate-500 transition-colors"
            >
              <Bell size={18} />
              <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-10 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-50">
                <div className="p-3 border-b border-slate-200">
                  <h4 className="text-sm font-semibold text-slate-900">Notifications</h4>
                </div>
                <div className="divide-y divide-slate-100">
                  <div className="p-3 hover:bg-slate-50 cursor-pointer">
                    <p className="text-xs font-medium text-slate-900">Low Stock Alert</p>
                    <p className="text-xs text-slate-500 mt-0.5">Disposable Syringes 5ml — 350 units remaining (below reorder level)</p>
                    <p className="text-xs text-slate-400 mt-1">2 hours ago</p>
                  </div>
                  <div className="p-3 hover:bg-slate-50 cursor-pointer">
                    <p className="text-xs font-medium text-slate-900">Order Awaiting Approval</p>
                    <p className="text-xs text-slate-500 mt-0.5">ORD-2026-004 — Inkosi Albert Luthuli Central Hospital</p>
                    <p className="text-xs text-slate-400 mt-1">4 hours ago</p>
                  </div>
                  <div className="p-3 hover:bg-slate-50 cursor-pointer">
                    <p className="text-xs font-medium text-amber-700">Expiry Warning</p>
                    <p className="text-xs text-slate-500 mt-0.5">Blood Glucose Test Strips — expires 30 Jun 2026</p>
                    <p className="text-xs text-slate-400 mt-1">1 day ago</p>
                  </div>
                </div>
                <div className="p-3 border-t border-slate-200">
                  <button className="text-xs font-medium w-full text-center" style={{ color: "var(--ih-blue)" }}>
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* User Profile */}
          <div className="flex items-center gap-2 pl-1">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
              style={{ background: "var(--ih-blue)" }}
            >
              JN
            </div>
            <div className="hidden md:block">
              <div className="text-xs font-semibold text-slate-900 leading-tight">John Nkosi</div>
              <div className="text-xs text-slate-500 leading-tight">Administrator</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors"
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`flex flex-col flex-shrink-0 transition-all duration-300 overflow-hidden ${
            sidebarOpen ? "w-60" : "w-0"
          }`}
          style={{ background: "var(--ih-navy)" }}
        >
          {/* Logo */}
          <div className="px-4 py-4 border-b flex-shrink-0" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "var(--ih-blue)" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L12 22M2 12L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M6 6C8.5 8.5 15.5 8.5 18 6M6 18C8.5 15.5 15.5 15.5 18 18" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white leading-tight whitespace-nowrap">Infinitas Health</div>
                <div className="text-xs leading-tight whitespace-nowrap" style={{ color: "rgba(255,255,255,0.45)", fontSize: "9px", letterSpacing: "0.05em" }}>
                  SUPPLY MANAGEMENT
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-4">
            {navSections.map((section) => (
              <div key={section.label}>
                <p
                  className="px-2 mb-1.5 whitespace-nowrap overflow-hidden"
                  style={{ fontSize: "9px", letterSpacing: "0.08em", color: "rgba(255,255,255,0.35)", fontWeight: 600 }}
                >
                  {section.label}
                </p>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150 ${
                          active ? "text-white" : "hover:text-white"
                        }`}
                        style={{
                          background: active ? "var(--ih-blue)" : "transparent",
                          color: active ? "white" : "rgba(255,255,255,0.6)",
                        }}
                        onMouseEnter={(e) => {
                          if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
                        }}
                      >
                        <Icon size={15} className="flex-shrink-0" />
                        <span className="text-xs font-medium whitespace-nowrap">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom sidebar info */}
          <div className="px-4 py-3 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="text-center">
              <p className="whitespace-nowrap" style={{ fontSize: "9px", color: "rgba(255,255,255,0.25)" }}>
                © 2026 Infinitas Health (Pty) Ltd
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
