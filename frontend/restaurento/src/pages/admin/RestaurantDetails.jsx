import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Lock,
  Phone,
  Mail,
  Clock,
  Download,
  FileText,
  ChevronRight,
} from "lucide-react";
import ImageGallery from "../../components/shared/ImageGallery";
import MenuGrid from "../../components/shared/MenuGrid";
import TimeSlotViewer from "../../components/shared/TimeSlotViewer";
import adminService from "../../services/admin.service";
import LocationViewer from "../../components/shared/LocationViewer";
import { formatTime12Hour } from "../../utils/timeUtils";
import {
  showConfirm,
  showPrompt,
  showSuccess,
  showError,
} from "../../utils/alert";
import Loader from "../../components/Loader";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminButton from "../../components/admin/ui/AdminButton";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const DOC_LABELS = {
  restaurantLicense: "Restaurant License",
  businessCert: "Business Certificate",
  fssaiCert: "FSSAI Certificate",
  ownerIdCert: "Owner ID Proof",
};

const formatDocLabel = (key) =>
  DOC_LABELS[key] ||
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();

const LockableSection = ({ children, isLocked }) => (
  <div className="relative">
    <div
      className={
        isLocked
          ? "filter blur-[3px] pointer-events-none select-none opacity-60"
          : ""
      }
    >
      {children}
    </div>
    {isLocked && (
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/40 backdrop-blur-[2px] rounded-xl border border-dashed border-gray-300">
        <div className="bg-white p-3 rounded-full shadow-sm border border-gray-100 mb-2.5">
          <Lock className="text-[#ff5e00]" size={20} />
        </div>
        <p className="text-sm font-semibold text-gray-800">Content Locked</p>
        <p className="text-xs text-gray-500 mt-0.5">
          Available after onboarding completion
        </p>
      </div>
    )}
  </div>
);

const RestaurantDetails = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeMenuTab, setActiveMenuTab] = useState("Dinner");

  const handleApprove = async () => {
    const result = await showConfirm(
      "Approve Restaurant",
      `Are you sure you want to approve ${data.restaurantName}? This will grant them full access to the platform.`,
      "Confirm Approval"
    );

    if (result.isConfirmed) {
      await updateVerificationStatus("approved");
    }
  };

  const handleReject = async () => {
    const result = await showPrompt(
      "Reject Application",
      "Please specify the reason for rejection:",
      "Reject Application"
    );

    if (result.isConfirmed && result.value) {
      await updateVerificationStatus("rejected", result.value);
    }
  };

  const updateVerificationStatus = async (status, reason = "") => {
    try {
      const response = await adminService.toggleRestaurantVerificationStatus(
        restaurantId,
        { verificationStatus: status, reason }
      );

      if (response?.user) {
        setData((prev) => ({
          ...prev,
          verificationStatus: response.user.verificationStatus,
          verificationHistory: response.user.verificationHistory,
        }));

        await showSuccess(
          status === "approved"
            ? "Approved Successfully"
            : "Application Rejected",
          `The restaurant application has been ${status}.`
        );
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showError("Action Failed", "Could not update verification status.");
    }
  };

  useEffect(() => {
    const fetchRestaurantDetails = async () => {
      try {
        setLoading(true);
        const response = await adminService.getRestaurantDetails(restaurantId);
        if (response.user) {
          const fetchedData = {
            ...response.user,
            tags: response.user.tags || [],
            images: response.user.images || [],
            menu: response.user.menuItems || [],
            location: response.user.location || {
              type: "Point",
              coordinates: [0, 0],
            },
          };
          if (fetchedData.location.coordinates) {
            fetchedData.location = {
              lat: fetchedData.location.coordinates[1],
              lng: fetchedData.location.coordinates[0],
              ...fetchedData.location,
            };
          }

          setData(fetchedData);
        }
      } catch (error) {
        console.error("Error fetching restaurant details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (restaurantId) {
      fetchRestaurantDetails();
    }
  }, [restaurantId]);

  const handleStatusToggle = async () => {
    try {
      showConfirm(
        data.status === "active"
          ? "Suspend Restaurant?"
          : "Activate Restaurant?",
        `Are you sure you want to ${
          data.status === "active" ? "suspend" : "activate"
        } ${data.restaurantName}?`,
        data.status === "active" ? "Yes, Suspend" : "Yes, Activate"
      ).then(async (result) => {
        if (result.isConfirmed) {
          const response = await adminService.toggleRestaurantStatus(
            restaurantId
          );
          if (response?.data?.user) {
            setData((prev) => ({
              ...prev,
              status: response.data.user.status,
            }));
            showSuccess(
              "Status Updated",
              `Restaurant has been ${
                response.data.user.status === "active"
                  ? "activated"
                  : "suspended"
              }.`
            );
          }
        }
      });
    } catch (error) {
      console.error("Error toggling status:", error);
      showError("Action Failed", "Could not update status.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  if (!data) {
    return (
      <AdminEmptyState
        title="Restaurant not found"
        description="This restaurant profile may have been removed or is unavailable."
        action={
          <button
            type="button"
            onClick={() => navigate("/admin/restaurants")}
            className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Back to Restaurants
          </button>
        }
      />
    );
  }

  const menuItems = data.menu || [];
  const filteredItems = menuItems.filter((item) => {
    return item.categories.includes(activeMenuTab);
  });

  const hasValidCoords =
    data.location?.lat &&
    data.location?.lng &&
    !Number.isNaN(Number(data.location.lat)) &&
    !Number.isNaN(Number(data.location.lng));

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-3 min-w-0">
        <button
          type="button"
          onClick={() => navigate("/admin/restaurants")}
          className="hover:text-[#ff5e00] transition-colors shrink-0"
        >
          Restaurants
        </button>
        <ChevronRight size={13} className="text-gray-400 shrink-0" />
        <span className="text-gray-900 truncate">{data.restaurantName}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight break-words">
            {data.restaurantName}
          </h1>
          <AdminStatusBadge status={data.status} />
        </div>

        <AdminButton
          variant={data.status === "active" ? "danger" : "success-outline"}
          size="md"
          onClick={handleStatusToggle}
          className="shrink-0 self-start sm:self-auto"
        >
          {data.status === "active" ? "Suspend Restaurant" : "Activate Restaurant"}
        </AdminButton>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="col-span-12 lg:col-span-8 space-y-6 min-w-0">
          <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Basic Information
            </h2>
            {data.description && (
              <p className="text-gray-600 text-sm leading-relaxed mb-5 break-words">
                {data.description}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="flex items-start gap-3 min-w-0">
                <Phone size={16} className="text-[#ff5e00] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900 break-all mt-0.5">
                    {data.restaurantPhone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 min-w-0">
                <Mail size={16} className="text-[#ff5e00] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900 break-all mt-0.5">
                    {data.email}
                  </p>
                </div>
              </div>

              {data.isOnboardingCompleted && data.openingHours?.days && (
                <div className="flex items-start gap-3 md:col-span-2 min-w-0 pt-4 border-t border-gray-100">
                  <Clock size={16} className="text-[#ff5e00] mt-0.5 shrink-0" />
                  <div className="w-full">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      Opening Hours
                    </p>
                    <div className="text-xs grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-6">
                      {data.openingHours.days.map((day, i) => (
                        <div
                          key={i}
                          className="grid grid-cols-[2.75rem_1fr] gap-x-2 items-center"
                        >
                          <span className="font-medium text-gray-500">
                            {DAY_NAMES[i].substring(0, 3)}
                          </span>
                          {day.isClosed ? (
                            <span className="text-gray-400">Closed</span>
                          ) : (
                            <span className="text-gray-900 font-medium whitespace-nowrap tabular-nums">
                              {formatTime12Hour(day.startTime)} –{" "}
                              {formatTime12Hour(day.endTime)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {data.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-gray-100">
                {data.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-orange-50/80 text-[#cc4b00] border border-orange-200/60 px-3 py-1 rounded-full text-xs font-medium capitalize"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          <LockableSection isLocked={!data.isOnboardingCompleted}>
            <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Restaurant Visuals
              </h2>
              <ImageGallery images={data.images} />
            </section>
          </LockableSection>

          <LockableSection isLocked={!data.isOnboardingCompleted}>
            <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Weekly Schedule & Slots
              </h2>
              <TimeSlotViewer days={data.openingHours?.days || []} />
            </section>
          </LockableSection>

          <LockableSection isLocked={!data.isOnboardingCompleted}>
            <section className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h2 className="text-base font-semibold text-gray-900">Menu</h2>
                <div className="flex flex-wrap gap-1.5">
                  {["Breakfast", "Lunch", "Dinner"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveMenuTab(tab)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        activeMenuTab === tab
                          ? "bg-[#fff5eb] text-[#ff5e00] border-orange-200/70"
                          : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <MenuGrid
                items={filteredItems}
                activeTab={activeMenuTab}
                emptyStateMessage="No menu items found"
              />
            </section>
          </LockableSection>
        </div>

        {/* Right Column */}
        <div className="col-span-12 lg:col-span-4 space-y-6 min-w-0">
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Approval Status
            </h3>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-gray-100">
              <span className="text-xs font-medium text-gray-500">
                Verification
              </span>
              <AdminStatusBadge status={data.verificationStatus} />
            </div>

            {data.verificationStatus === "pending" &&
              (data.submissionAttempts || 0) <= 3 && (
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={handleReject}
                    className="h-9 bg-white border border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-200 rounded-lg text-xs font-medium transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}

            <div className="border-l-2 border-gray-100 ml-1 pl-4 space-y-5 relative">
              {(data.verificationHistory || [])
                .slice()
                .reverse()
                .map((historyItem, index) => (
                  <div key={index} className="relative">
                    <div
                      className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        historyItem.status === "approved"
                          ? "bg-emerald-500"
                          : historyItem.status === "rejected"
                          ? "bg-red-500"
                          : historyItem.status === "banned"
                          ? "bg-gray-900"
                          : "bg-amber-500"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-semibold capitalize text-gray-900">
                        {historyItem.status}
                      </p>
                      {historyItem.reason && (
                        <p className="text-xs text-gray-600 mt-1">
                          "{historyItem.reason}"
                        </p>
                      )}
                      <p className="text-[11px] text-gray-400 mt-1 tabular-nums">
                        {new Date(historyItem.date).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}

              <div className="relative">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white bg-gray-300" />
                <p className="text-xs font-medium text-gray-700">
                  Application Created
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5 tabular-nums">
                  {new Date(data.createdAt).toLocaleString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </div>

          <LockableSection isLocked={!data.isOnboardingCompleted}>
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">
                Seating & Rates
              </h3>
              <div className="divide-y divide-gray-100">
                {[
                  ["Total Seats", `${data.totalSeats || 0}`],
                  ["Booking Rate", `₹${data.slotPrice || 0} / person`],
                  ["Slot Duration", `${data.slotConfig?.duration || 0} min`],
                  ["Gap Duration", `${data.slotConfig?.gap || 0} min`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between items-center py-2.5 first:pt-0 last:pb-0 text-xs"
                  >
                    <span className="text-gray-500 font-medium">{k}</span>
                    <span className="font-semibold text-gray-900 tabular-nums">
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </LockableSection>

          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Legal Documents
            </h3>
            <div className="space-y-2.5">
              {Object.keys(data.documents || {}).map((doc) => (
                <button
                  key={doc}
                  type="button"
                  onClick={() => window.open(data.documents[doc], "_blank")}
                  className="w-full group flex items-center justify-between gap-2 p-3 bg-gray-50/70 rounded-lg border border-gray-200/60 hover:border-orange-200 hover:bg-orange-50/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5 text-gray-700 min-w-0">
                    <FileText
                      size={15}
                      className="text-gray-400 group-hover:text-[#ff5e00] shrink-0 transition-colors"
                    />
                    <span className="text-xs font-medium group-hover:text-gray-900 truncate">
                      {formatDocLabel(doc)}
                    </span>
                  </div>
                  <Download
                    size={14}
                    className="text-gray-400 group-hover:text-[#ff5e00] shrink-0 transition-colors"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Location
            </h3>
            <LocationViewer lat={data.location.lat} lng={data.location.lng} />
            <p className="text-xs text-gray-600 leading-relaxed mt-3 break-words">
              {data.address}
            </p>
            {hasValidCoords && (
              <p className="text-[11px] text-gray-400 mt-1.5 tabular-nums">
                {Number(data.location.lat).toFixed(4)},{" "}
                {Number(data.location.lng).toFixed(4)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
