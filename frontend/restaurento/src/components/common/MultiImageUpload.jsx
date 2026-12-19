import React, { useCallback, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useDropzone } from "react-dropzone";
import { Upload, X } from "lucide-react";
import ImageCropper from "./ImageCropper";
import { showToast } from "../../utils/alert";

const MultiImageUpload = ({
  name,
  label,
  required,
  maxFiles = 5,
  aspectRatio = 16 / 9,
}) => {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();
  const existingFiles = watch(name) || [];

  const [imageToCrop, setImageToCrop] = useState(null);
  const [pendingFiles, setPendingFiles] = useState([]);

  const onDrop = useCallback(
    async (acceptedFiles, fileRejections) => {
      if (fileRejections.length > 0) {
        const genericRejection = fileRejections[0].errors[0];
        if (genericRejection.code === "file-invalid-type") {
          showToast(
            "Some files were skipped: Only JPG, PNG, WEBP are allowed.",
            "error"
          );
        } else if (genericRejection.code === "file-too-large") {
          showToast(
            "Some files were skipped: Max size per file is 5MB.",
            "error"
          );
        } else {
          showToast(
            `${fileRejections.length} file(s) rejected: ${genericRejection.message}`,
            "error"
          );
        }
      }

      const remainingSlots = maxFiles - existingFiles.length;
      if (remainingSlots <= 0) {
        if (acceptedFiles.length > 0) {
          showToast(`Limit reached. You can only upload ${maxFiles} images.`, "warning");
        }
        return;
      }

      const validImages = [];
      const rejected = [];

      acceptedFiles.forEach((file) => {
        if (!file.type.startsWith("image/")) {
          rejected.push({ name: file.name, reason: "Not an image" });
        } else if (file.size > 5 * 1024 * 1024) {
          rejected.push({ name: file.name, reason: "Too large (>5MB)" });
        } else if (validImages.length < remainingSlots) {
          validImages.push(file);
        }
      });

      if (rejected.length > 0) {
        showToast(
          `${rejected.length} additional file(s) missed the size/type check.`,
          "error"
        );
      }

      if (validImages.length === 0) return;

      const standardizedFiles = await Promise.all(
        validImages.map(async (file) => {
          const dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
          });
          return Object.assign(file, { preview: dataUrl });
        })
      );

      if (standardizedFiles.length > 0) {
        setImageToCrop(standardizedFiles[0].preview);
        setPendingFiles(standardizedFiles.slice(1));
      }
    },
    [existingFiles, maxFiles]
  );

  const removeFile = (index) => {
    const current = watch(name) || [];
    const updatedFiles = current.filter((_, i) => i !== index);
    setValue(name, updatedFiles, { shouldValidate: true });
  };

  const handleCropComplete = async (croppedDataUrl) => {
    const res = await fetch(croppedDataUrl);
    const blob = await res.blob();
    const finalFile = new File([blob], "restaurant-image.jpg", {
      type: "image/jpeg",
    });
    Object.assign(finalFile, { preview: croppedDataUrl });

    const current = watch(name) || [];
    if (current.length < maxFiles) {
      setValue(name, [...current, finalFile], { shouldValidate: true });
    }

    if (pendingFiles.length > 0) {
      const next = pendingFiles[0];
      setPendingFiles(pendingFiles.slice(1));
      setImageToCrop(next.preview);
    } else {
      setImageToCrop(null);
      setPendingFiles([]);
    }
  };

  const handleCancelCrop = () => {
    setImageToCrop(null);
    setPendingFiles([]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxFiles: maxFiles,
    multiple: true,
  });

  return (
    <div className="w-full space-y-3">
      {label ? (
        <label className="block text-sm font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
          <span className="ml-2 text-xs font-normal text-gray-400">
            (Max {maxFiles} images)
          </span>
        </label>
      ) : (
        <p className="text-xs text-gray-500">
          Maximum {maxFiles} images allowed ({existingFiles.length}/{maxFiles}{" "}
          uploaded)
        </p>
      )}

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer group ${
          isDragActive
            ? "border-[#ff5e00] bg-orange-50/70"
            : "border-gray-200 hover:border-[#ff5e00] hover:bg-gray-50/70"
        }`}
      >
        <input {...getInputProps({ "aria-label": label || name || "Upload images" })} />
        <div className="flex flex-col items-center gap-2.5">
          <div className="p-2.5 bg-gray-50 border border-gray-100 rounded-full text-[#ff5e00] group-hover:scale-105 transition-transform">
            <Upload size={20} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">
              Click to upload or drag & drop
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              JPG, PNG, WEBP (Max 5MB each)
            </p>
          </div>
        </div>
      </div>

      {existingFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
          {existingFiles.map((file, index) => (
            <div
              key={index}
              className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-video bg-gray-50"
            >
              <img
                src={file.preview}
                alt={`Restaurant upload ${index + 1}`}
                className="w-full h-full object-cover"
              />

              <button
                type="button"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => removeFile(index)}
                className="absolute top-2 right-2 p-1.5 bg-white/95 text-gray-700 hover:text-red-600 rounded-full shadow-sm border border-gray-200/80 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                title="Remove"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {errors[name] && (
        <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>
      )}

      {imageToCrop && (
        <ImageCropper
          imageSrc={imageToCrop}
          aspect={aspectRatio}
          onCropComplete={handleCropComplete}
          onCancel={handleCancelCrop}
        />
      )}
    </div>
  );
};

export default MultiImageUpload;
