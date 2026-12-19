import { z } from "zod";
import { ChevronRight } from "lucide-react";
import Step1BasicInfo from "../../components/onboarding/Step1BasicInfo";
import Step2Seating from "../../components/onboarding/Step2Seating";
import Loader from "../../components/Loader";

import { stepSchemas } from "../../schemas/onboardingSchema";
import restaurantService from "../../services/restaurant.service";
import { minutesToTime, timeToMinutes } from "../../utils/timeUtils";

import { showSuccess, showError } from "../../utils/alert";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const editRestaurantSchema = z.intersection(stepSchemas[0], stepSchemas[1]);

const EditRestaurant = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const methods = useForm({
    resolver: zodResolver(editRestaurantSchema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        const { restaurant } = await restaurantService.getProfile();

        const formattedOpeningHours = {
          ...restaurant.openingHours,
          days: restaurant.openingHours.days.map((day) => ({
            ...day,
            startTime:
              typeof day.startTime === "number"
                ? minutesToTime(day.startTime)
                : day.startTime,
            endTime:
              typeof day.endTime === "number"
                ? minutesToTime(day.endTime)
                : day.endTime,
          })),
        };

        const formattedData = {
          description: restaurant.description,
          tags: restaurant.tags || [],
          openingHours: formattedOpeningHours,
          slotConfig: restaurant.slotConfig || { duration: 60, gap: 0 },
          totalSeats: restaurant.totalSeats,
          slotPrice: restaurant.slotPrice,
          images:
            restaurant.images?.map((url) => ({
              preview: url,
              isExisting: true,
            })) || [],
        };
        reset(formattedData);
      } catch (error) {
        showError("Error", "Failed to load restaurant details.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchRestaurantData();
  }, [reset]);

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("description", data.description);
      formData.append("totalSeats", data.totalSeats);
      formData.append("slotPrice", data.slotPrice);
      formData.append("slotConfig", JSON.stringify(data.slotConfig));

      const openingHoursPayload = {
        ...data.openingHours,
        days: data.openingHours.days.map((day) => ({
          ...day,
          startTime:
            typeof day.startTime === "string"
              ? timeToMinutes(day.startTime)
              : day.startTime,
          endTime:
            typeof day.endTime === "string"
              ? timeToMinutes(day.endTime)
              : day.endTime,
        })),
      };
      formData.append("openingHours", JSON.stringify(openingHoursPayload));
      data.tags.forEach((tag) => formData.append("tags[]", tag));

      if (data.images && data.images.length > 0) {
        data.images.forEach((file) => {
          if (!file.isExisting) {
            formData.append("images", file);
          }
        });
        const existingImages = data.images
          .filter((img) => img.isExisting)
          .map((img) => img.preview);
        formData.append("existingImages", JSON.stringify(existingImages));
      }

      await restaurantService.updateProfile(formData);
      showSuccess("Updated!", "Your restaurant details have been updated.");
      navigate("/restaurant/settings");
    } catch (error) {
      showError(
        "Update Failed",
        error.response?.data?.message ||
          error.message ||
          "Something went wrong."
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" text="Loading Details..." showText={true} />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-gray-500"
          >
            <button
              type="button"
              onClick={() => navigate("/restaurant/settings")}
              className="hover:text-gray-900 transition-colors"
            >
              Settings
            </button>
            <ChevronRight size={13} className="text-gray-400" />
            <span className="text-gray-900">Edit Restaurant</span>
          </nav>
        }
        title="Edit Restaurant"
        subtitle="Update your restaurant profile, opening schedule, seating, and photos."
      />

      <Card noPadding>
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-5 sm:p-6 space-y-8"
          >
            <Step1BasicInfo isEditing={true} />
            <hr className="border-gray-100" />
            <Step2Seating isEditing={true} />

            <div className="flex justify-end gap-2.5 pt-5 border-t border-gray-100">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => navigate("/restaurant/settings")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </Card>
    </>
  );
};

export default EditRestaurant;
