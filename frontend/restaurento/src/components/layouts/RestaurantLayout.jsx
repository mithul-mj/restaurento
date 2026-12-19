import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../restaurant/Sidebar";
import { Menu } from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "../ErrorFallback";

const RestaurantLayout = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const location = useLocation();

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.startsWith("/restaurant/bookings")) return "bookings";
    if (path.startsWith("/restaurant/check-in")) return "check-in";
    if (path.startsWith("/restaurant/menu")) return "menu";
    if (path.startsWith("/restaurant/offers")) return "offers";
    if (path.startsWith("/restaurant/earnings")) return "earnings";
    if (
      path.startsWith("/restaurant/settings") ||
      path.startsWith("/restaurant/edit-restaurant")
    ) {
      return "settings";
    }
    return "dashboard";
  };

  const activeTab = getActiveTab();

  return (
    <div className="flex min-h-screen bg-[#f8f9fb] text-gray-900 font-restaurant antialiased">
      <Sidebar
        isOpen={isMobileSidebarOpen}
        setIsOpen={setIsMobileSidebarOpen}
        activeTab={activeTab}
      />

      <div className="flex-1 min-w-0 lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-gray-200/75 px-4 flex items-center justify-between lg:hidden">
          <div className="flex items-center">
            <img
              src="/text.png"
              alt="Restaurento"
              className="h-6 w-auto"
            />
          </div>
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 -mr-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100/70 transition-colors"
          >
            <Menu size={22} />
          </button>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 min-w-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <ErrorBoundary
              FallbackComponent={ErrorFallback}
              resetKeys={[location.pathname]}
            >
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RestaurantLayout;
