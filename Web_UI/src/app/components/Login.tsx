import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Shield, Activity, UserPlus, LogIn } from "lucide-react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth";

import { auth } from "../../firebase/firebase.ts";
import { useCreateUser } from "@dataconnect/generated/react";
import { UserRole } from "@dataconnect/generated";

export default function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.SALES_REP);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const createUserMutation = useCreateUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsLoading(true);

    if (isSignUp) {
      if (!firstName || !lastName || !email || !password) {
        setError("Please fill in all required fields.");
        setIsLoading(false);
        return;
      }

      if (role === UserRole.ADMIN || role === UserRole.MANAGER) {
        setError("Registration as Manager or Administrator is restricted.");
        setIsLoading(false);
        return;
      }

      try {
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        await createUserMutation.mutateAsync({
          id: userCred.user.uid,
          firstName,
          lastName,
          username: username.trim() || null,
          email,
          role,
        } as any);

        navigate("/dashboard");
      } catch (err: any) {
        console.error(err);
        if (err.code === "auth/email-already-in-use") {
          setError("Email address is already in use.");
        } else if (err.code === "auth/weak-password") {
          setError("Password should be at least 6 characters.");
        } else {
          setError(err.message || "Failed to create profile. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        await setPersistence(
          auth,
          rememberMe
            ? browserLocalPersistence
            : browserSessionPersistence
        );

        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      
        navigate("/dashboard");

      } catch (error: any) {

      console.error(error);

        switch (error.code) {

            case "auth/too-many-requests":
                setError("Too many failed login attempts. Please try again later.");
                break;

            case "auth/network-request-failed":
                setError("Unable to connect. Please check your internet connection.");
                break;

            default:
                setError("Invalid email or password.");
                break;
        }

      } finally {

        setIsLoading(false);

      }
    }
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
            {/* Mode Switcher Tabs */}
            <div className="flex border-b border-slate-200 mb-6">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-semibold border-b-2 text-center transition-colors ${
                  !isSignUp
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
                onClick={() => {
                  setIsSignUp(false);
                  setError("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-semibold border-b-2 text-center transition-colors ${
                  isSignUp
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
                onClick={() => {
                  setIsSignUp(true);
                  setError("");
                }}
              >
                Create Profile
              </button>
            </div>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-1">
                {isSignUp ? "Create your Profile" : "Sign in"}
              </h2>
              <p className="text-slate-500 text-sm">
                {isSignUp
                  ? "Select your role and enter your details to register"
                  : "Access your supply management dashboard"}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="firstName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                        placeholder="John"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                        placeholder="Doe"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="username" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Username (Optional)
                    </label>
                    <input
                      type="text"
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                      placeholder="johndoe"
                    />
                  </div>

                  <div>
                    <label htmlFor="role" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Role / Position *
                    </label>
                    <select
                      id="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:border-blue-600 bg-white"
                      required
                    >
                      <option value={UserRole.SALES_REP}>Sales Representative</option>
                      <option value={UserRole.INVENTORY_CLERK}>Inventory Clerk</option>
                      <option value={UserRole.SUPPLIER_COORDINATOR}>Supplier Coordinator</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none text-sm"
                  placeholder="you@infinitashealth.co.za"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none text-sm"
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

              {!isSignUp && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  />
                  <label htmlFor="remember" className="text-sm text-slate-600">
                    Keep me signed in
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-all disabled:opacity-70 mt-4 flex items-center justify-center gap-2"
                style={{ background: "var(--ih-blue)" }}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="white"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="white"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Processing...
                  </span>
                ) : isSignUp ? (
                  <>
                    <UserPlus size={16} /> Create Profile
                  </>
                ) : (
                  <>
                    <LogIn size={16} /> Sign In
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
