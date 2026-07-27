import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Shield, Activity } from "lucide-react";

const DEMO_USERS = [
  { role: "Administrator", email: "john.nkosi@infinitashealth.co.za", password: "admin123" },
  { role: "Sales Representative", email: "sarah.johnson@infinitashealth.co.za", password: "sales123" },
  { role: "Inventory Clerk", email: "emily.rodriguez@infinitashealth.co.za", password: "clerk123" },
  { role: "Manager", email: "robert.thompson@infinitashealth.co.za", password: "manager123" },
];

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("john.nkosi@infinitashealth.co.za");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate("/dashboard");
    }, 800);
  };

  const fillDemo = (user: typeof DEMO_USERS[0]) => {
    setEmail(user.email);
    setPassword(user.password);
    setError("");
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--ih-navy)" }}>
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex flex-col w-1/2 p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full border-2 border-white" />
          <div className="absolute top-20 left-20 w-80 h-80 rounded-full border border-white" />
          <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full border-2 border-white" />
          <div className="absolute bottom-40 right-20 w-64 h-64 rounded-full border border-white" />
        </div>

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--ih-blue)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L12 22M2 12L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M6 6C8.5 8.5 15.5 8.5 18 6M6 18C8.5 15.5 15.5 15.5 18 18" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
              </svg>
            </div>
            <div>
              <div className="text-white font-bold text-lg leading-tight">Infinitas Health</div>
              <div className="text-blue-300 text-xs font-medium tracking-widest">SUPPLY MANAGEMENT</div>
            </div>
          </div>

          <div className="space-y-6 mb-16">
            <h1 className="text-4xl font-bold text-white leading-tight">
              Medical Supply<br />
              <span style={{ color: "#60a5fa" }}>Management System</span>
            </h1>
            <p className="text-blue-200 text-base leading-relaxed max-w-xs">
              End-to-end inventory, traceability, and financial management for specialised medical equipment supply across South Africa.
            </p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-4">
            {[
              { icon: Activity, text: "Full batch traceability from manufacturer to hospital" },
              { icon: Shield, text: "SAHPRA-compliant product registration tracking" },
              { icon: Activity, text: "Real-time inventory alerts and expiry management" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(255,255,255,0.1)" }}
                >
                  <f.icon size={14} className="text-blue-300" />
                </div>
                <p className="text-blue-200 text-sm">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-auto">
          <p className="text-blue-400 text-xs">
            © 2026 Infinitas Health (Pty) Ltd · Johannesburg, South Africa · ISO 13485 Certified
          </p>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--ih-blue)" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L12 22M2 12L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="font-bold text-slate-900">Infinitas Health</div>
              <div className="text-slate-500 text-xs">Supply Management</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Sign in</h2>
              <p className="text-slate-500 text-sm">Access your supply management dashboard</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent text-sm transition-colors"
                  style={{ "--tw-ring-color": "var(--ih-blue)" } as React.CSSProperties}
                  onFocus={(e) => e.target.style.borderColor = "var(--ih-blue)"}
                  onBlur={(e) => e.target.style.borderColor = "#cbd5e1"}
                  placeholder="you@infinitashealth.co.za"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <a href="#" className="text-xs font-medium" style={{ color: "var(--ih-blue)" }}>
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none text-sm transition-colors"
                    onFocus={(e) => e.target.style.borderColor = "var(--ih-blue)"}
                    onBlur={(e) => e.target.style.borderColor = "#cbd5e1"}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <label htmlFor="remember" className="text-sm text-slate-600">
                  Keep me signed in
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-all disabled:opacity-70"
                style={{ background: "var(--ih-blue)" }}
                onMouseEnter={(e) => { if (!isLoading) (e.target as HTMLElement).style.background = "#1a56a4cc"; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.background = "var(--ih-blue)"; }}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                      <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in…
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>
          </div>

          {/* Demo Users */}
          <div className="mt-4 bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Demo Accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((user) => (
                <button
                  key={user.role}
                  onClick={() => fillDemo(user)}
                  className="text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <p className="text-xs font-semibold text-slate-800 leading-tight">{user.role}</p>
                  <p className="text-xs text-slate-400 truncate leading-tight mt-0.5">{user.email.split("@")[0]}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
