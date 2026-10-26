import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, Outlet } from "react-router";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { QueryFetchPolicy } from "firebase/data-connect";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@dataconnect/generated";
import { auth, dataConnect } from "../../firebase/firebase";
import { CurrentUserContext, isKnownRole, type CurrentUser } from "../access";

type AccountProblem = "missing" | "inactive" | "unknownRole" | "loadFailed";

// What a signed-in user is told when their profile doesn't let them in
const PROBLEM_MESSAGES: Record<AccountProblem, string> = {
  missing: "Your account isn't set up for this system. Please contact an administrator.",
  inactive: "Your account has been deactivated. Please contact an administrator.",
  unknownRole: "Your account's role isn't recognised. Please contact an administrator.",
  loadFailed: "Could not load your account. Please try again.",
};

export default function ProtectedRoute() {

    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<CurrentUser | null>(null);
    const [problem, setProblem] = useState<AccountProblem | null>(null);
    const [loading, setLoading] = useState(true);
    const queryClient = useQueryClient();
    // Counts profile checks, so a slow answer for an earlier user is ignored
    const latestCheck = useRef(0);

    // Only an active profile with a known role lets the user in; nothing is shown while it loads
    const checkAccount = useCallback(async () => {
      const check = ++latestCheck.current;
      setLoading(true);
      let found: CurrentUser | null = null;
      let nextProblem: AccountProblem | null = null;
      try {
        // Data Connect caches one GetCurrentUser result for everyone, so fetch this user's profile before any page reads it
        const result = await getCurrentUser(dataConnect, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
        found = result.data.users[0] ?? null;
        if (!found) nextProblem = "missing";
        else if (!found.active) nextProblem = "inactive";
        else if (!isKnownRole(found.role)) nextProblem = "unknownRole";
      } catch (error) {
        console.error("Failed to load the current user:", error);
        nextProblem = "loadFailed";
      }
      if (check !== latestCheck.current) return;
      setProfile(nextProblem ? null : found);
      setProblem(nextProblem);
      setLoading(false);
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setUser(currentUser);
        if (currentUser) {
          await checkAccount();
        } else {
          latestCheck.current++;
          // Don't show the previous user's cached data to whoever signs in next
          queryClient.clear();
          setProfile(null);
          setProblem(null);
          setLoading(false);
        }
    });

    return () => unsubscribe();
  }, [queryClient, checkAccount]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-blue-600" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-slate-500 text-sm font-medium">Authenticating...</p>
        </div>
      </div>
    );
  }
    if (!user) {

        return <Navigate to="/login" replace />;

    }

    // A signed-in user whose profile doesn't let them in sees why, and no page
    if (problem || !profile) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div role="alert" className="max-w-md w-full bg-white rounded-xl border border-slate-200 p-6 text-center space-y-4">
            <h1 className="text-lg font-semibold text-slate-900">Access denied</h1>
            <p className="text-sm text-slate-600">{PROBLEM_MESSAGES[problem ?? "missing"]}</p>
            <div className="flex justify-center gap-3">
              {problem === "loadFailed" && (
                <button
                  onClick={() => checkAccount()}
                  className="px-4 py-2 text-sm font-medium text-white rounded-lg"
                  style={{ background: "var(--ih-blue)" }}
                >
                  Retry
                </button>
              )}
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Pages read the checked profile from here rather than loading their own copy
    return (
      <CurrentUserContext.Provider value={profile}>
        <Outlet />
      </CurrentUserContext.Provider>
    );
}
