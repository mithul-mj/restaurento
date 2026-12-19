import { useState } from "react";
import { Plus, Pencil, Trash2, UtensilsCrossed } from "lucide-react";
import useMenu from "../../hooks/useMenu";
import useDebounce from "../../hooks/useDebounce";
import AddDishModal from "../../components/modals/AddDishModal";
import { showConfirm } from "../../utils/alert";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import SearchInput from "../../components/ui/SearchInput";
import TableCard from "../../components/ui/TableCard";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";

const TABS = ["All", "Breakfast", "Lunch", "Dinner"];
const PAGE_LIMIT = 8;

export default function Menu() {
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [failedImages, setFailedImages] = useState({});

  const [editingItem, setEditingItem] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 500);

  const {
    menu,
    isLoading,
    toggleAvailability,
    pagination,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
    isSaving,
  } = useMenu({
    page,
    limit: PAGE_LIMIT,
    search: debouncedSearch,
    category: activeTab,
  });

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleToggleAvailability = async (item) => {
    const result = await showConfirm(
      "Change Availability?",
      `Make "${item.name}" ${item.isAvailable ? "unavailable" : "available"}?`,
      "Yes, Change"
    );

    if (result.isConfirmed) {
      toggleAvailability(item._id);
    }
  };

  const handleDelete = async (item) => {
    const result = await showConfirm(
      "Delete Dish?",
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
      "Yes, Delete"
    );
    if (result.isConfirmed) {
      try {
        await deleteMenuItem(item._id);
      } catch {
        // Error notification handled by useMenu hook
      }
    }
  };

  const handleCloseModal = () => {
    setEditingItem(null);
    setIsAddModalOpen(false);
  };

  const handleSave = async (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("price", data.price);
    formData.append("description", data.description);
    formData.append("dietaryPreference", data.dietaryPreference);

    if (Array.isArray(data.categories)) {
      data.categories.forEach((cat) => formData.append("categories", cat));
    } else if (data.category) {
      formData.append("categories", data.category);
    }

    if (data.image) {
      const imgFile = Array.isArray(data.image) ? data.image[0] : data.image;
      if (imgFile instanceof File) {
        formData.append("image", imgFile);
      }
    }

    try {
      if (editingItem) {
        await updateMenuItem({ itemId: editingItem._id, data: formData });
      } else {
        await addMenuItem(formData);
      }
      handleCloseModal();
    } catch {
      // Keep modal open on failure; error notification handled by useMenu hook
    }
  };

  const hasActiveFilters = Boolean(debouncedSearch || activeTab !== "All");

  return (
    <>
      <PageHeader
        title="Menu"
        subtitle="Manage dishes and availability across meal periods."
        actions={
          <Button
            variant="primary"
            size="lg"
            icon={Plus}
            iconSize={16}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add Dish
          </Button>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center mb-5">
        <div
          role="tablist"
          aria-label="Filter menu by meal period"
          className="inline-flex bg-white border border-gray-200/80 p-1 rounded-lg w-full md:w-auto md:shrink-0 gap-1 overflow-x-auto no-scrollbar"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab)}
                className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#fff5eb] text-[#ff5e00] font-semibold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <SearchInput
          value={search}
          onChange={handleSearch}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
          placeholder="Search menu items..."
          ariaLabel="Search menu items"
          className="w-full md:w-72 md:shrink-0"
        />
      </div>

      {/* Menu List */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200/80 divide-y divide-gray-100 mb-6">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="p-4 sm:px-5 animate-pulse flex items-center gap-4"
            >
              <div className="w-14 h-14 bg-gray-100 rounded-lg shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3.5 bg-gray-100 rounded w-1/4" />
                <div className="h-3 bg-gray-100 rounded w-2/5" />
              </div>
            </div>
          ))}
        </div>
      ) : menu.length > 0 ? (
        <TableCard className="mb-6">
          {menu.map((item) => {
            const imgFailed = failedImages[item._id] || !item.image;
            return (
              <div
                key={item._id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {imgFailed ? (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-gray-100 border border-gray-200/70 flex items-center justify-center text-gray-400 shrink-0">
                      <UtensilsCrossed size={18} />
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item._id]: true,
                        }))
                      }
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover bg-gray-100 border border-gray-200/70 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {item.name}
                      </h3>
                      {item.dietaryPreference === "non-veg" ? (
                        <span className="text-red-600 text-[10px] font-semibold border border-red-200 bg-red-50 px-1.5 py-0.5 rounded shrink-0">
                          NON-VEG
                        </span>
                      ) : (
                        <span className="text-emerald-700 text-[10px] font-semibold border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                          VEG
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap mt-1.5">
                      <span className="text-sm font-semibold text-[#ff5e00] tabular-nums">
                        ₹{Number(item.price || 0).toFixed(2)}
                      </span>
                      {(item.categories || []).map((cat, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-medium ${
                        item.isAvailable ? "text-gray-700" : "text-gray-400"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(item.isAvailable)}
                      aria-label={`Toggle availability for ${item.name}`}
                      onClick={() => handleToggleAvailability(item)}
                      className={`h-5 w-9 rounded-full p-0.5 transition-colors cursor-pointer ${
                        item.isAvailable ? "bg-[#ff5e00]" : "bg-gray-200"
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${
                          item.isAvailable ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${item.name}`}
                      title="Edit"
                      onClick={() => setEditingItem(item)}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      title="Delete"
                      onClick={() => handleDelete(item)}
                      className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </TableCard>
      ) : (
        <EmptyState
          icon={UtensilsCrossed}
          title={hasActiveFilters ? "No matching dishes" : "No menu items yet"}
          description={
            hasActiveFilters
              ? "Try adjusting your search query or switching meal tabs."
              : "Add your first dish so customers can browse and pre-order."
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearch("");
                  setActiveTab("All");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                icon={Plus}
                onClick={() => setIsAddModalOpen(true)}
              >
                Add Dish
              </Button>
            )
          }
          className="mb-6"
        />
      )}

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalCount || 0}
        perPage={pagination.perPage || PAGE_LIMIT}
        itemLabel="items"
        onPageChange={setPage}
      />

      {(editingItem || isAddModalOpen) && (
        <AddDishModal
          initialData={editingItem}
          isSaving={isSaving}
          onClose={handleCloseModal}
          onSave={handleSave}
        />
      )}
    </>
  );
}
