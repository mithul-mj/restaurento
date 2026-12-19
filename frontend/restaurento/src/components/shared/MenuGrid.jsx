import React from "react";
import { ChefHat } from "lucide-react";
import { getImageUrl } from "../../utils/imageUtils";

const MenuGrid = ({ items = [], activeTab, emptyStateMessage }) => {
  if (items.length === 0) {
    return (
      <div className="col-span-full text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
        <ChefHat className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-gray-400 text-sm">
          {emptyStateMessage ||
            (activeTab ? `No items in ${activeTab}` : "No menu items found")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {items.map((item, index) => (
        <div
          key={item.id || index}
          className="bg-white border border-gray-200/80 rounded-xl p-3 flex gap-3.5 hover:border-gray-300 transition-colors group min-w-0">
          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
            <img
              src={
                getImageUrl(item.image) ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"
              }
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div className="min-w-0">
              <h4 className="text-sm font-medium text-gray-900 line-clamp-1">
                {item.name}
              </h4>
              <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                {item.description ||
                  item.desc ||
                  "Freshly prepared house specialty."}
              </p>
            </div>
            <div className="font-semibold text-[#ff5e00] text-sm mt-1.5 tabular-nums">
              {typeof item.price === "number" ? `₹${item.price}` : item.price}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MenuGrid;
