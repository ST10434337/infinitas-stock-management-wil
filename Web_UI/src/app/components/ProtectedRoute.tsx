import { Navigate, Outlet } from "react-router";
import { auth } from "../../firebase/firebase";

export default function ProtectedRoute() {

    // I check whether a Firebase user is currently signed in.
    if (!auth.currentUser) {

        return <Navigate to="/login" replace />;

    }

    // I allow access to all protected pages.
    return <Outlet />;

}