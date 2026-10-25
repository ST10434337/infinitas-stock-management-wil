import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { QueryFetchPolicy } from "firebase/data-connect";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@dataconnect/generated";
import { auth, dataConnect } from "../../firebase/firebase";

export default function ProtectedRoute() {

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const queryClient = useQueryClient();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (currentUser) {
          // Data Connect caches one GetCurrentUser result for everyone, so fetch this user's profile before any page reads it
          try {
            await getCurrentUser(dataConnect, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
          } catch (error) {
            console.error(error);
          }
        } else {
          // Don't show the previous user's cached data to whoever signs in next
          queryClient.clear();
        }
        setUser(currentUser);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [queryClient]);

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
    // I allow access to all protected pages.
    return <Outlet />;
}