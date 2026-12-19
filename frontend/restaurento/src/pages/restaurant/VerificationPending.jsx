import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  XCircle,
  AlertCircle,
  ArrowRight,
  Ban,
  LogOut,
  Clock,
} from "lucide-react";
import restaurantService from "../../services/restaurant.service";
import authService from "../../services/auth.service";
import { logout } from "../../redux/slices/authSlice";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const VerificationPending = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [rejectionReason, setRejectionReason] = useState(null);

  useEffect(() => {
    if (
      user?.verificationStatus === "rejected" ||
      user?.verificationStatus === "banned"
    ) {
      const fetchReason = async () => {
        try {
          const { restaurant } = await restaurantService.getProfile();
          if (restaurant.verificationHistory?.length > 0) {
            const latestEntry =
              restaurant.verificationHistory[
                restaurant.verificationHistory.length - 1
              ];
            if (latestEntry) {
              setRejectionReason(latestEntry.reason);
            }
          }
        } catch (e) {
          console.error("Failed to fetch rejection reason", e);
        }
      };
      fetchReason();
    }
  }, [user]);

  const isRejected = user?.verificationStatus === "rejected";
  const isBanned = user?.verificationStatus === "banned";

  const handleSignOut = async () => {
    try {
      await authService.logout("RESTAURANT");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      dispatch(logout());
      navigate("/restaurant/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] font-restaurant antialiased flex flex-col items-center justify-between p-4 sm:p-6">
      <div className="w-full max-w-lg my-auto py-8 text-center">
        <div className="flex justify-center mb-6">
          <img
            src="/text.png"
            alt="Restaurento"
            className="h-9 sm:h-11 w-auto"
          />
        </div>

        <Card className="p-6 sm:p-8">
          {isBanned ? (
            <div className="space-y-5">
              <div className="w-14 h-14 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mx-auto text-red-600">
                <Ban size={26} />
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
                  Account Suspended
                </h1>
                <p className="text-sm text-gray-500 mt-1.5">
                  Your account has been suspended due to repeated verification
                  failures or policy violations.
                </p>
              </div>

              {rejectionReason && (
                <div className="bg-red-50/70 border border-red-200/70 p-4 rounded-xl text-left">
                  <h2 className="text-xs font-semibold text-red-800 flex items-center gap-1.5 mb-1">
                    <AlertCircle size={14} />
                    <span>Reason for Suspension</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-red-700">
                    {rejectionReason}
                  </p>
                </div>
              )}

              <Button
                variant="danger-soft"
                size="lg"
                icon={LogOut}
                onClick={handleSignOut}
                className="w-full"
              >
                Log Out
              </Button>
            </div>
          ) : isRejected ? (
            <div className="space-y-5">
              <div className="w-14 h-14 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mx-auto text-red-500">
                <XCircle size={26} />
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
                  Application Action Required
                </h1>
                <p className="text-sm text-gray-500 mt-1.5">
                  Your restaurant submission needs a few corrections before
                  approval.
                </p>
              </div>

              <div className="bg-red-50/70 border border-red-200/70 p-4 rounded-xl text-left">
                <h2 className="text-xs font-semibold text-red-800 flex items-center gap-1.5 mb-1">
                  <AlertCircle size={14} />
                  <span>Feedback from Reviewer</span>
                </h2>
                <p className="text-xs sm:text-sm text-red-700">
                  {rejectionReason ||
                    "Please review your application details and documents."}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="secondary"
                  size="lg"
                  icon={LogOut}
                  onClick={handleSignOut}
                  className="sm:w-auto"
                >
                  Log Out
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate("/restaurant/pre-approval")}
                  className="flex-1"
                >
                  <span>Edit Application</span>
                  <ArrowRight size={15} />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="w-14 h-14 bg-orange-50 border border-orange-100 rounded-full flex items-center justify-center mx-auto text-[#ff5e00]">
                <Clock size={26} />
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
                  Verification in Progress
                </h1>
                <p className="text-sm text-gray-500 mt-1.5">
                  Your restaurant details are currently being reviewed by our
                  team. We usually respond within 24 hours.
                </p>
              </div>

              <Button
                variant="secondary"
                size="md"
                icon={LogOut}
                onClick={handleSignOut}
              >
                Log Out
              </Button>
            </div>
          )}
        </Card>
      </div>

      <p className="text-xs text-gray-400 py-2">
        © {new Date().getFullYear()} Restaurento Inc.
      </p>
    </div>
  );
};

export default VerificationPending;
