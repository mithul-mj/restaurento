import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../../redux/slices/authSlice";
import { useForm, FormProvider } from "react-hook-form";
import {
  FileText,
  MapPin,
  Building,
  Phone,
  AlertCircle,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { showSuccess, showConfirm, showError } from "../../utils/alert";
import FileUploadCard from "../../components/common/FileUploadCard";
import FormInput from "../../components/common/FormInput";
import preApprovalSchema from "../../schemas/preApprovalSchema";
import restaurantService from "../../services/restaurant.service";
import MapContainer from "../../components/restaurant/MapContainer";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const PreApproval = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const methods = useForm({
    resolver: zodResolver(preApprovalSchema),
    mode: "onChange",
  });

  const { user } = useSelector((state) => state.auth);
  const [rejectionReason, setRejectionReason] = useState(null);

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;

  const currentLat = watch("latitude");
  const currentLng = watch("longitude");

  useEffect(() => {
    if (user?.verificationStatus === "rejected") {
      const loadData = async () => {
        try {
          const { restaurant } = await restaurantService.getProfile();

          if (restaurant.verificationHistory?.length > 0) {
            const latestRejection =
              restaurant.verificationHistory[
                restaurant.verificationHistory.length - 1
              ];
            if (latestRejection) {
              setRejectionReason(latestRejection.reason);
            }
          }

          setValue("restaurantName", restaurant.restaurantName);
          setValue("restaurantPhone", restaurant.restaurantPhone);
          setValue("address", restaurant.address);
          if (restaurant.location?.coordinates) {
            setValue("longitude", restaurant.location.coordinates[0]);
            setValue("latitude", restaurant.location.coordinates[1]);
          }

          const mockFile = (url) => {
            if (!url) return null;
            return {
              name: "Existing Document",
              size: 0,
              preview: url,
              isExisting: true,
            };
          };

          setValue(
            "restaurantLicense",
            mockFile(restaurant.documents?.restaurantLicense)
          );
          setValue(
            "businessCert",
            mockFile(restaurant.documents?.businessCert)
          );
          setValue("fssaiCert", mockFile(restaurant.documents?.fssaiCert));
          setValue("ownerIdCert", mockFile(restaurant.documents?.ownerIdCert));
        } catch (error) {
          console.error("Failed to load profile", error);
        }
      };
      loadData();
    }
  }, [user, setValue]);

  const handleLocationSelect = useCallback(
    (loc) => {
      setValue("latitude", loc.lat, { shouldValidate: true });
      setValue("longitude", loc.lng, { shouldValidate: true });
      if (loc.address) {
        setValue("address", loc.address, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
      }
    },
    [setValue]
  );

  const onSubmit = async (data) => {
    const confirm = await showConfirm(
      "Submit for Pre-Approval?",
      "Please verify all details. You cannot edit them while under review.",
      "Yes, Submit"
    );

    if (confirm.isConfirmed) {
      try {
        const formData = new FormData();
        formData.append("restaurantName", data.restaurantName);
        formData.append("restaurantPhone", data.restaurantPhone);
        formData.append("address", data.address);
        if (data.latitude) formData.append("latitude", data.latitude);
        if (data.longitude) formData.append("longitude", data.longitude);

        const fileFields = [
          "restaurantLicense",
          "businessCert",
          "fssaiCert",
          "ownerIdCert",
        ];
        fileFields.forEach((field) => {
          const file = data[field];
          if (file && !file.isExisting) {
            formData.append(field, file);
          }
        });

        const response = await restaurantService.preApproval(formData);
        if (!response.success) {
          throw new Error(response.message);
        }
        showSuccess("Submitted!", "Your application is under review.");
        dispatch(updateUser({ verificationStatus: "pending" }));
        navigate("/restaurant/verification-pending", { replace: true });
      } catch (error) {
        console.error("Error submitting pre-approval:", error);
        showError(
          "Submission Error",
          error.response?.data?.message ||
            error.message ||
            "Failed to submit application"
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] font-restaurant antialiased p-4 sm:p-6 lg:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center mb-6">
          <img src="/text.png" alt="Restaurento" className="h-9 sm:h-11 w-auto" />
        </div>

        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
            Restaurant Pre-Approval
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Submit your restaurant details, location, and verification documents.
          </p>
        </div>

        {rejectionReason && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-900">
                Previous Application Rejected
              </p>
              <p className="text-xs sm:text-sm text-red-700 mt-0.5">
                {rejectionReason}
              </p>
            </div>
          </div>
        )}

        <Card noPadding>
          <FormProvider {...methods}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="p-5 sm:p-6 lg:p-8 space-y-8"
            >
              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <Building className="text-[#ff5e00]" size={17} />
                  <h2 className="text-base font-semibold text-gray-900">
                    Basic Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    name="restaurantName"
                    label="Restaurant Name"
                    placeholder="e.g. The Gourmet Kitchen"
                    icon={Building}
                    required
                  />
                  <FormInput
                    name="restaurantPhone"
                    label="Restaurant Phone (10 digits)"
                    placeholder="e.g. 9876543210"
                    icon={Phone}
                    type="tel"
                    required
                  />
                </div>

                <div className="bg-gray-50/70 p-4 rounded-xl border border-gray-200/80 space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                      <MapPin size={15} className="text-[#ff5e00]" />
                      <span>
                        Pin Restaurant Location{" "}
                        <span className="text-red-500">*</span>
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Search above or click on the map to pin your exact restaurant coordinates.
                    </p>
                  </div>

                  <MapContainer
                    onLocationSelect={handleLocationSelect}
                    initialLat={
                      typeof currentLat === "number" ? currentLat : undefined
                    }
                    initialLng={
                      typeof currentLng === "number" ? currentLng : undefined
                    }
                  />

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 font-mono">
                    <span>
                      Lat:{" "}
                      {currentLat !== undefined
                        ? Number(currentLat).toFixed(6)
                        : "—"}
                    </span>
                    <span>
                      Lng:{" "}
                      {currentLng !== undefined
                        ? Number(currentLng).toFixed(6)
                        : "—"}
                    </span>
                  </div>
                  {methods.formState.errors.latitude && (
                    <span className="text-red-500 text-xs block">
                      Location selection is required. Please click on the map.
                    </span>
                  )}
                </div>

                <FormInput
                  name="address"
                  label="Full Address"
                  placeholder="Street, City, State, Zip Code"
                  icon={MapPin}
                  required
                />
              </div>

              <div className="space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                  <FileText className="text-[#ff5e00]" size={17} />
                  <h2 className="text-base font-semibold text-gray-900">
                    Required Documents
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FileUploadCard
                    name="restaurantLicense"
                    label="Restaurant License"
                    required
                  />
                  <FileUploadCard
                    name="businessCert"
                    label="Business Registration"
                    required
                  />
                  <FileUploadCard
                    name="fssaiCert"
                    label="FSSAI License"
                    required
                  />
                  <FileUploadCard
                    name="ownerIdCert"
                    label="Owner's ID Proof"
                    required
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-gray-100 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </div>
            </form>
          </FormProvider>
        </Card>
      </div>
    </div>
  );
};

export default PreApproval;
