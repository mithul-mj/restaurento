import React from "react";
import {
  LayoutDashboard,
  CalendarDays,
  UtensilsCrossed,
  TrendingUp,
  Settings,
  X,
  Maximize,
  Gift,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const Sidebar = ({ isOpen, setIsOpen, activeTab }) => {
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    {
      id: "dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/restaurant/dashboard",
    },
    {
      id: "bookings",
      icon: CalendarDays,
      label: "Bookings",
      path: "/restaurant/bookings",
    },
    {
      id: "check-in",
      icon: Maximize,
      label: "Scan & Check-in",
      path: "/restaurant/check-in",
    },
    {
      id: "menu",
      icon: UtensilsCrossed,
      label: "Menu",
      path: "/restaurant/menu",
    },
    {
      id: "offers",
      icon: Gift,
      label: "My Offers",
      path: "/restaurant/offers",
    },
    {
      id: "earnings",
      icon: TrendingUp,
      label: "Earnings",
      path: "/restaurant/earnings",
    },
    {
      id: "settings",
      icon: Settings,
      label: "Settings",
      path: "/restaurant/settings",
    },
  ];

  const displayName = user?.restaurantName || user?.fullName || user?.name || "Restaurant Owner";
  const displaySub = user?.email || "Restaurant Partner";
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/35 backdrop-blur-[1px] lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200/75 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-xl lg:shadow-none" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="h-16 flex items-center justify-between lg:justify-center border-b border-gray-100 px-5 shrink-0">
            <Link
              to="/restaurant/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center"
            >
              <img
                src="/text.png"
                alt="Restaurento"
                className="h-8 w-auto"
              />
            </Link>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setIsOpen(false)}
              className="p-2 -mr-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100/70 transition-colors lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5 overflow-y-auto no-scrollbar">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-[#fff5eb] text-[#ff5e00] font-semibold"
                      : "text-gray-600 font-medium hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon
                    size={18}
                    className={isActive ? "text-[#ff5e00]" : "text-gray-400"}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-gray-100 mt-auto">
            <Link
              to="/restaurant/settings"
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                activeTab === "settings"
                  ? "bg-[#fff5eb] border-orange-200/60"
                  : "border-transparent hover:bg-gray-50 hover:border-gray-200/70"
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-[#fff5eb] border border-orange-100 flex items-center justify-center text-[#ff5e00] text-sm font-semibold shrink-0">
                {displayInitial}
              </div>
              <div className="flex-1 min-w-0">
                <span
                  className={`block text-sm font-medium truncate transition-colors ${
                    activeTab === "settings" ? "text-[#ff5e00]" : "text-gray-900"
                  }`}
                >
                  {displayName}
                </span>
                <p className="text-xs text-gray-500 truncate">{displaySub}</p>
              </div>
              <ChevronRight
                size={15}
                className={
                  activeTab === "settings"
                    ? "text-[#ff5e00] shrink-0"
                    : "text-gray-400 shrink-0"
                }
              />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
