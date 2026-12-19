import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CloudUpload } from "lucide-react";
import ImageCropper from "../../common/ImageCropper";
import { showToast } from "../../../utils/alert";
import { bannerSchema } from "../../../schemas/bannerSchema";
import AdminModal from "../ui/AdminModal";
import AdminButton from "../ui/AdminButton";

const CreateBannerModal = ({ isOpen, onClose, onCreate, isCreating, initialData }) => {
    const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
        resolver: zodResolver(bannerSchema),
        defaultValues: {
            targetLink: "",
            isActive: true,
            image: null
        }
    });

    const [previewUrl, setPreviewUrl] = useState(null);
    const [cropperOpen, setCropperOpen] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState(null);
    const fileInputRef = useRef(null);

    const imageFile = watch("image");

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                reset({
                    targetLink: initialData.targetLink || "",
                    isActive: initialData.isActive,
                    image: null
                });
                setPreviewUrl(initialData.imageUrl);
            } else {
                reset({
                    targetLink: "",
                    isActive: true,
                    image: null
                });
                setPreviewUrl(null);
            }
            setCropperOpen(false);
            setTempImageSrc(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }, [isOpen, initialData, reset]);

    const handleFileSelect = (file) => {
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                showToast("Please upload a valid image file.", "error");
                if (fileInputRef.current) fileInputRef.current.value = "";
                return;
            }

            // Validate size
            if (file.size > 5 * 1024 * 1024) {
                showToast("Banner image must be under 5MB.", "error");
                if (fileInputRef.current) fileInputRef.current.value = "";
                return;
            }

            setTempImageSrc(URL.createObjectURL(file));
            setCropperOpen(true);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleCropComplete = async (croppedDataUrl) => {
        setPreviewUrl(croppedDataUrl);
        try {
            const res = await fetch(croppedDataUrl);
            const blob = await res.blob();
            const croppedFile = new File([blob], "banner-cropped.jpg", { type: "image/jpeg" });

            setValue("image", croppedFile, { shouldValidate: true, shouldDirty: true });
            setCropperOpen(false);
        } catch (error) {
            console.error("Error creating file from crop:", error);
        }
    };

    const onFormSubmit = (data) => {
        if (!data.image && !initialData) return;

        const formData = new FormData();
        if (data.image) {
            formData.append("image", data.image);
        }
        formData.append("targetLink", data.targetLink);
        formData.append("isActive", data.isActive);

        onCreate(formData);
    };

    return (
        <AdminModal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="lg"
            title={initialData ? "Edit Banner" : "Add New Banner"}
            subtitle="Upload a 16:5 promotional banner and optional destination URL"
            footer={
                <div className="flex gap-3">
                    <AdminButton
                        variant="secondary"
                        size="lg"
                        onClick={onClose}
                        className="flex-1"
                    >
                        Cancel
                    </AdminButton>
                    <AdminButton
                        type="submit"
                        form="banner-modal-form"
                        variant="primary"
                        size="lg"
                        disabled={!imageFile && !initialData}
                        loading={isCreating}
                        className="flex-1"
                    >
                        {isCreating ? "Saving..." : (initialData ? "Update Banner" : "Save Banner")}
                    </AdminButton>
                </div>
            }
            overlayContent={
                cropperOpen ? (
                    <div
                        className="fixed inset-0 z-[9999]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ImageCropper
                            imageSrc={tempImageSrc}
                            onCropComplete={handleCropComplete}
                            onCancel={() => setCropperOpen(false)}
                            aspect={16 / 5}
                        />
                    </div>
                ) : null
            }
        >
            <form id="banner-modal-form" onSubmit={handleSubmit(onFormSubmit)} className="p-5 sm:p-6 space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-700 block">Banner Image</label>
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                handleFileSelect(e.dataTransfer.files[0]);
                            }}
                            className="relative flex flex-col items-center justify-center w-full h-40 sm:h-48 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#ff5e00] hover:bg-orange-50/20 transition-colors bg-gray-50/70 group"
                        >
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover rounded-xl"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <div className="p-2.5 mb-2.5 rounded-full bg-orange-50 text-[#ff5e00]">
                                        <CloudUpload size={22} />
                                    </div>
                                    <p className="mb-1 text-sm text-gray-900 font-medium">Click to upload</p>
                                    <p className="absolute bottom-3 right-3 text-xs text-gray-400">Rec. 1600×500</p>
                                </div>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) => handleFileSelect(e.target.files[0])}
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-gray-700 block">Banner Link</label>
                        <input
                            type="text"
                            placeholder="e.g., https://example.com/promo"
                            {...register("targetLink")}
                            className="w-full h-10 px-3.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/15 focus:border-[#ff5e00] transition-colors placeholder:text-gray-400"
                        />
                        {errors.targetLink && <p className="text-red-500 text-xs">{errors.targetLink.message}</p>}
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-gray-50/70 border border-gray-200/80 rounded-xl">
                        <div>
                            <p className="text-sm font-medium text-gray-900">Status</p>
                            <p className="text-xs text-gray-500 mt-0.5">Visible to customers</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                {...register("isActive")}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#ff5e00]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ff5e00]"></div>
                        </label>
                    </div>
            </form>
        </AdminModal>
    );
};

export default CreateBannerModal;
