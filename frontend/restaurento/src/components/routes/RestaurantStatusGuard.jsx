import { useSelector, useDispatch } from "react-redux";
import { Outlet, Navigate, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../redux/slices/authSlice";
import authService from "../../services/auth.service";
import Button from "../ui/Button";
import { AlertCircle } from "lucide-react";

const RestaurantStatusGuard = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <Outlet />;

  const status = user.verificationStatus;
  const path = location.pathname;

  if (status === "new") {
    if (path !== "/restaurant/pre-approval") {
      return <Navigate to="/restaurant/pre-approval" replace />;
    }
    return <Outlet />;
  } else if (status === "pending") {
    if (path !== "/restaurant/verification-pending") {
      return <Navigate to="/restaurant/verification-pending" replace />;
    }
    return <Outlet />;
  } else if (status === "rejected") {
    if (
      path !== "/restaurant/verification-pending" &&
      path !== "/restaurant/pre-approval"
    ) {
      return <Navigate to="/restaurant/verification-pending" replace />;
    }
    return <Outlet />;
  } else if (status === "banned") {
    if (path !== "/restaurant/verification-pending") {
      return <Navigate to="/restaurant/verification-pending" replace />;
    }
    return <Outlet />;
  } else if (status === "approved") {
    if (!user.isOnboardingCompleted) {
      if (path !== "/restaurant/onboarding") {
        return <Navigate to="/restaurant/onboarding" replace />;
      }
      return <Outlet />;
    }

    if (
      path === "/restaurant/onboarding" ||
      path === "/restaurant/verification-pending" ||
      path === "/restaurant/pre-approval"
    ) {
      return <Navigate to="/restaurant/dashboard" replace />;
    }

    return <Outlet />;
  }

  const handleSignOut = async () => {
    try {
      await authService.logout("RESTAURANT");
    } catch {
      // Clear local session regardless of network response
    } finally {
      dispatch(logout());
      navigate("/restaurant/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] font-restaurant antialiased flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] max-w-md w-full p-6 text-center">
        <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={20} />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">
          Account Status Unavailable
        </h1>
        <p className="text-sm text-gray-500 mt-1 mb-5">
          Unknown verification status: <span className="font-medium text-gray-700">{status || "None"}</span>
        </p>
        <Button variant="danger-soft" size="lg" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>
    </div>
  );
};

export default RestaurantStatusGuard;
