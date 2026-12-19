import React, { useState, useEffect } from "react";
import { Plus, Link as LinkIcon, Pencil, Trash2, Image } from "lucide-react";
import { useBanners } from "../../hooks/useBanners";
import { showConfirm } from "../../utils/alert";
import Loader from "../../components/Loader";
import CreateBannerModal from "../../components/admin/modals/CreateBannerModal";
import AdminPageHeader from "../../components/admin/ui/AdminPageHeader";
import AdminStatusBadge from "../../components/admin/ui/AdminStatusBadge";
import AdminPagination from "../../components/admin/ui/AdminPagination";
import AdminEmptyState from "../../components/admin/ui/AdminEmptyState";
import AdminButton from "../../components/admin/ui/AdminButton";

const LIMIT = 4;

const Banners = () => {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);

  const {
    data,
    isLoading,
    isCreating,
    createBanner,
    updateBanner,
    isUpdating,
    toggleStatus,
    deleteBanner,
  } = useBanners({ page, limit: LIMIT });

  const banners = data?.data || [];
  const pagination = data?.pagination || {};

  const handleCreateFn = (formData) => {
    if (selectedBanner) {
      updateBanner(
        { id: selectedBanner._id, formData },
        {
          onSuccess: () => {
            setIsCreateOpen(false);
            setSelectedBanner(null);
          },
        }
      );
    } else {
      createBanner(formData, {
        onSuccess: () => {
          setIsCreateOpen(false);
        },
      });
    }
  };

  const handleToggle = (banner) => {
    const action = banner.isActive ? "deactivate" : "activate";
    showConfirm(
      `${action.charAt(0).toUpperCase() + action.slice(1)} Banner?`,
      `Are you sure you want to ${action} this banner?`
    ).then((result) => {
      if (result.isConfirmed) {
        toggleStatus(banner._id);
      }
    });
  };

  const handleDelete = (id) => {
    showConfirm(
      "Delete Banner?",
      "Are you sure you want to delete this banner?"
    ).then((result) => {
      if (result.isConfirmed) {
        deleteBanner(id);
      }
    });
  };

  useEffect(() => {
    if (page > 1 && pagination?.totalPages < page) {
      setPage((prev) => Math.max(1, prev - 1));
    }
  }, [pagination?.totalPages, page]);

  if (isLoading && !data) {
    return (
      <div className="flex justify-center items-center min-h-[55vh]">
        <Loader size="medium" showText={true} />
      </div>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="Banners"
        subtitle="Manage promotional banners shown on the customer home screen."
        actions={
          <AdminButton
            variant="primary"
            size="lg"
            icon={Plus}
            iconSize={16}
            onClick={() => setIsCreateOpen(true)}
          >
            Add Banner
          </AdminButton>
        }
      />

      {banners.length > 0 ? (
        <div className="space-y-5 mb-6">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="bg-white rounded-xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden"
            >
              <div className="relative aspect-[16/5] w-full bg-gray-100">
                <img
                  src={banner.imageUrl}
                  alt={banner.title || "Banner preview"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <AdminStatusBadge
                    status={banner.isActive ? "active" : "inactive"}
                  />
                </div>
              </div>

              <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-gray-100 bg-white">
                <div className="flex items-center gap-2 text-gray-500 text-xs sm:text-sm w-full sm:flex-1 min-w-0">
                  <LinkIcon size={15} className="text-gray-400 shrink-0" />
                  {banner.targetLink ? (
                    <a
                      href={banner.targetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate min-w-0 hover:text-[#ff5e00] transition-colors"
                    >
                      {banner.targetLink}
                    </a>
                  ) : (
                    <span className="text-gray-400 truncate">
                      No target URL configured
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-medium text-gray-500">
                      Visible
                    </span>
                    <button
                      type="button"
                      aria-label={
                        banner.isActive
                          ? "Deactivate banner"
                          : "Activate banner"
                      }
                      onClick={() => handleToggle(banner)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#ff5e00]/25 ${
                        banner.isActive ? "bg-[#ff5e00]" : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          banner.isActive ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Edit banner"
                      onClick={() => {
                        setSelectedBanner(banner);
                        setIsCreateOpen(true);
                      }}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-[#ff5e00] hover:border-orange-200 flex items-center justify-center transition-colors"
                      title="Edit Banner"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete banner"
                      onClick={() => handleDelete(banner._id)}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors"
                      title="Delete Banner"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AdminEmptyState
          icon={Image}
          title="No banners yet"
          description="Upload a promotional banner to feature offers on the home screen."
          action={
            <AdminButton
              variant="primary"
              size="md"
              onClick={() => setIsCreateOpen(true)}
            >
              Add Banner
            </AdminButton>
          }
          className="mb-6"
        />
      )}

      <AdminPagination
        page={page}
        totalPages={pagination.totalPages || 1}
        totalItems={pagination.totalBanners ?? banners.length}
        perPage={LIMIT}
        itemLabel="banners"
        onPageChange={setPage}
      />

      <CreateBannerModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setSelectedBanner(null);
        }}
        onCreate={handleCreateFn}
        isCreating={isCreating || isUpdating}
        initialData={selectedBanner}
      />
    </>
  );
};

export default Banners;
