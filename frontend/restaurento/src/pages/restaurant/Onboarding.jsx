import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm, FormProvider } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingSchema, stepSchemas } from "../../schemas/onboardingSchema";
import { Check } from "lucide-react";
import { showSuccess, showError, showConfirm } from "../../utils/alert.js";
import { updateUser } from "../../redux/slices/authSlice.js";

import Step1BasicInfo from "../../components/onboarding/Step1BasicInfo";
import Step2Seating from "../../components/onboarding/Step2Seating";
import Step4Menu from "../../components/onboarding/Step4Menu";
import Step5Review from "../../components/onboarding/Step5Review";
import restaurantService from "../../services/restaurant.service.js";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const STEPS = ["Basic Info", "Seating & Photos", "Menu", "Review"];

const Onboarding = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState(0);
  const methods = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      description: "",
      tags: [],
      openingHours: {
        isSameEveryDay: false,
        days: [
          {
            startTime: "09:00",
            endTime: "22:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "09:00",
            endTime: "22:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "09:00",
            endTime: "22:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "09:00",
            endTime: "22:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "09:00",
            endTime: "23:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "10:00",
            endTime: "23:00",
            isClosed: false,
            generatedSlots: [],
          },
          {
            startTime: "10:00",
            endTime: "22:00",
            isClosed: false,
            generatedSlots: [],
          },
        ],
      },
      slotConfig: {
        duration: 60,
        gap: 0,
      },
      totalSeats: 0,
      images: [],
      menuItems: [],
      slotPrice: 0,
      termsAccepted: false,
    },
    mode: "onChange",
    shouldUnregister: false,
  });

  const {
    handleSubmit,
    trigger,
    formState: { isSubmitting },
  } = methods;

  const handleNext = async () => {
    const currentSchema = stepSchemas[currentStep];
    if (currentSchema) {
      const keys = Object.keys(currentSchema.shape);
      const isStepValid = await trigger(keys);
      if (isStepValid) {
        setCurrentStep((prevStep) => prevStep + 1);
      }
    } else {
      setCurrentStep((prevStep) => prevStep + 1);
    }
  };

  const onSubmit = async (data) => {
    const result = await showConfirm(
      "Complete Onboarding?",
      "Submit your restaurant setup? You can update these details later in settings.",
      "Yes, Submit"
    );

    if (!result.isConfirmed) return;

    const formData = new FormData();
    formData.append("description", data.description);
    formData.append("totalSeats", data.totalSeats);
    formData.append("slotPrice", data.slotPrice);
    formData.append("slotConfig", JSON.stringify(data.slotConfig));
    data.tags.forEach((tag) => formData.append("tags[]", tag));
    formData.append("openingHours", JSON.stringify(data.openingHours));

    if (data.images && data.images.length > 0) {
      Array.from(data.images).forEach((file) => {
        formData.append("images", file);
      });
    }

    data.menuItems.forEach((item, index) => {
      formData.append(`menuItems[${index}].name`, item.name);
      formData.append(`menuItems[${index}].price`, item.price);
      formData.append(`menuItems[${index}].description`, item.description || "");
      formData.append(
        `menuItems[${index}].dietaryPreference`,
        item.dietaryPreference
      );

      if (item.categories && item.categories.length > 0) {
        item.categories.forEach((cat, catIndex) => {
          formData.append(`menuItems[${index}].categories[${catIndex}]`, cat);
        });
      }

      if (item.image) {
        formData.append(`menuItems[${index}].image`, item.image);
      }
    });

    try {
      await restaurantService.onboard(formData);
      await showSuccess(
        "Setup Complete!",
        "Your restaurant is now ready on Restaurento."
      );
      dispatch(updateUser({ isOnboardingCompleted: true }));
      navigate("/restaurant/dashboard");
    } catch (error) {
      console.error("Onboarding failed:", error);
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to submit onboarding details. Please try again.";
      showError("Submission Failed", message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] font-restaurant antialiased p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-center mb-6">
          <img
            src="/text.png"
            alt="Restaurento"
            className="h-9 sm:h-11 w-auto"
          />
        </div>

        {/* Stepper */}
        <div className="mb-8 px-2 sm:px-8">
          <div className="grid grid-cols-4 relative">
            <div
              className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-gray-200 z-0"
              aria-hidden="true"
            />
            {STEPS.map((label, index) => (
              <div
                key={label}
                className="flex flex-col items-center relative z-10 min-w-0 px-1"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs font-semibold transition-colors bg-white ${
                    currentStep > index
                      ? "!bg-[#ff5e00] border-[#ff5e00] text-white"
                      : currentStep === index
                      ? "border-[#ff5e00] text-[#ff5e00] bg-[#fff5eb]"
                      : "border-gray-300 text-gray-400"
                  }`}
                >
                  {currentStep > index ? <Check size={15} /> : index + 1}
                </div>
                <p
                  className={`text-[11px] sm:text-xs font-medium mt-2 text-center truncate w-full ${
                    currentStep >= index ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Card noPadding>
          <FormProvider {...methods}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="p-5 sm:p-6 lg:p-8"
            >
              <div className={currentStep === 0 ? "block" : "hidden"}>
                <Step1BasicInfo />
              </div>
              <div className={currentStep === 1 ? "block" : "hidden"}>
                <Step2Seating />
              </div>
              <div className={currentStep === 2 ? "block" : "hidden"}>
                <Step4Menu />
              </div>
              <div className={currentStep === 3 ? "block" : "hidden"}>
                <Step5Review />
              </div>

              <div className="flex justify-between items-center mt-8 pt-5 border-t border-gray-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setCurrentStep((s) => s - 1)}
                  disabled={currentStep === 0}
                  className={currentStep === 0 ? "invisible" : ""}
                >
                  Back
                </Button>

                {currentStep < STEPS.length - 1 ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={handleNext}
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Finish Setup"}
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
