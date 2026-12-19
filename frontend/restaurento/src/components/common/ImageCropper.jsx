import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../../utils/canvasUtils';
import { Check, X, ZoomIn, ZoomOut } from 'lucide-react';
import { showToast } from '../../utils/alert';

const ImageCropper = ({ imageSrc, onCropComplete, onCancel, aspect = 16 / 9 }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // Ensure the container is fully rendered before mounting Cropper
        const timer = setTimeout(() => setIsLoaded(true), 200);
        const handleEscape = (e) => {
            if (e.key === 'Escape') onCancel?.();
        };
        document.addEventListener('keydown', handleEscape);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [onCancel]);

    const onCropChange = (crop) => {
        setCrop(crop);
    };

    const onZoomChange = (zoom) => {
        setZoom(zoom);
    };

    const handleCropComplete = (croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const handleSave = async () => {
        if (!croppedAreaPixels) return;
        try {
            const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
            onCropComplete(croppedImage);
        } catch (e) {
            console.error("Cropping failed:", e);
        }
    };

    const modalContent = (
        <div
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/70 backdrop-blur-[2px] p-3 sm:p-4"
            onClick={onCancel}
        >
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl border border-gray-200/80 w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
                <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                    <div>
                        <h3 className="font-semibold text-base sm:text-lg text-gray-900">Adjust Photo</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Drag to reposition and zoom to frame</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Close photo cropper"
                        onClick={onCancel}
                        className="p-2 -mr-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] bg-gray-900 w-full overflow-hidden">
                    {isLoaded && (
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={aspect}
                            onCropChange={onCropChange}
                            onZoomChange={onZoomChange}
                            onCropComplete={handleCropComplete}
                            onMediaError={(err) => {
                                console.error("Cropper media error", err);
                                showToast("Could not load image. It might be corrupted or a non-image file.", "error");
                                onCancel();
                            }}
                            classes={{
                                containerClassName: "cropper-container",
                                mediaClassName: "cropper-media",
                                cropAreaClassName: "cropper-area"
                            }}
                        />
                    )}
                </div>

                <div className="px-5 py-4 bg-white border-t border-gray-100 space-y-4 shrink-0">
                    <div className="flex items-center gap-3 bg-gray-50 px-3 py-2.5 rounded-lg border border-gray-200/70">
                        <button
                            type="button"
                            aria-label="Zoom out"
                            onClick={() => setZoom(Math.max(1, zoom - 0.1))}
                            className="p-1.5 hover:bg-gray-200/70 rounded-md text-gray-500 transition-colors"
                        >
                            <ZoomOut size={18} />
                        </button>
                        <input
                            type="range"
                            value={zoom}
                            min={1}
                            max={3}
                            step={0.01}
                            aria-label="Zoom level"
                            onChange={(e) => setZoom(parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-[#ff5e00]"
                        />
                        <button
                            type="button"
                            aria-label="Zoom in"
                            onClick={() => setZoom(Math.min(3, zoom + 0.1))}
                            className="p-1.5 hover:bg-gray-200/70 rounded-md text-gray-500 transition-colors"
                        >
                            <ZoomIn size={18} />
                        </button>
                    </div>

                    <div className="flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="h-9 px-4 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            Discard
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={!isLoaded}
                            className="h-9 px-5 text-xs sm:text-sm font-medium text-white bg-[#ff5e00] rounded-lg hover:bg-[#e05200] transition-colors inline-flex items-center gap-1.5 disabled:opacity-45"
                        >
                            <Check size={16} />
                            Apply Photo
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default ImageCropper;


