import { useFormContext, useFieldArray } from "react-hook-form";
import { Plus, Trash2, Pencil, Upload } from "lucide-react";
import { useState } from "react";
import AddDishModal from "../modals/AddDishModal";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";

const Step4Menu = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "menuItems",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const handleSaveDish = (dishData) => {
    if (editingIndex !== null) {
      update(editingIndex, dishData);
    } else {
      append(dishData);
    }
    setIsModalOpen(false);
    setEditingIndex(null);
  };

  const handleEditClick = (index) => {
    setEditingIndex(index);
    setIsModalOpen(true);
  };

  const handleAddNewClick = () => {
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 tracking-tight">
            Menu Items
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Add dishes available for customers to browse and pre-order.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          icon={Plus}
          onClick={handleAddNewClick}
          className="shrink-0"
        >
          Add Dish
        </Button>
      </div>

      {fields.length > 0 ? (
        <div className="bg-white border border-gray-200/80 rounded-xl divide-y divide-gray-100 overflow-hidden">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-200/70">
                  {field.image && field.image.preview ? (
                    <img
                      src={field.image.preview}
                      alt={field.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Upload size={18} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-semibold text-gray-900 truncate">
                      {field.name}
                    </h4>
                    {field.dietaryPreference === "non-veg" ? (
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
                    {field.description}
                  </p>
                  <div className="flex gap-1.5 flex-wrap mt-1.5">
                    {(field.categories || [field.category]).map((cat, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0">
                <span className="text-sm font-semibold text-[#ff5e00] tabular-nums">
                  ₹{Number(field.price || 0).toFixed(2)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit ${field.name}`}
                    onClick={() => handleEditClick(index)}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-blue-600 hover:border-blue-200 flex items-center justify-center transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${field.name}`}
                    onClick={() => remove(index)}
                    className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Plus}
          title="No dishes added yet"
          description="Add at least one menu item to continue setup."
          action={
            <Button
              type="button"
              variant="secondary"
              size="md"
              icon={Plus}
              onClick={handleAddNewClick}
            >
              Add Your First Dish
            </Button>
          }
        />
      )}

      {errors.menuItems && (
        <p className="text-red-500 text-xs">{errors.menuItems.message}</p>
      )}

      {isModalOpen && (
        <AddDishModal
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveDish}
          initialData={editingIndex !== null ? fields[editingIndex] : null}
        />
      )}
    </div>
  );
};

export default Step4Menu;
