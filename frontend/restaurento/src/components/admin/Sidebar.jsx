import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  Store,
  Users,
  DollarSign,
  X,
  Ticket,
  Image,
  ChevronRight,
} from "lucide-react";

const Sidebar = ({ isOpen, setIsOpen, activePage }) => {
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", link: "/admin/dashboard" },
    { icon: Store, label: "Restaurants", link: "/admin/restaurants" },
    { icon: Users, label: "Users", link: "/admin/users" },
    { icon: DollarSign, label: "Payments & Revenue", link: "/admin/finance" },
    { icon: Ticket, label: "Coupons", link: "/admin/coupons" },
    { icon: Image, label: "Banners", link: "/admin/banners" },
  ];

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
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200/75 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? "translate-x-0 shadow-xl lg:shadow-none" : "-translate-x-full"
          }`}
      >
        <div className="flex h-full flex-col">
          <div className="h-16 flex items-center justify-between lg:justify-center border-b border-gray-100 px-5 shrink-0">
            <Link to="/admin/dashboard" onClick={() => setIsOpen(false)} className="flex items-center">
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

          <nav className="flex-1 space-y-1 px-3 py-5 overflow-y-auto">
            {menuItems.map((item, index) => {
              const isActive = activePage === item.label;

              return (
                <Link
                  key={index}
                  to={item.link}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive
                    ? "bg-[#fff5eb] text-[#ff5e00] font-semibold"
                    : "text-gray-600 font-medium hover:bg-gray-50 hover:text-gray-900"
                    }`}
                >
                  <item.icon size={18} className={isActive ? "text-[#ff5e00]" : "text-gray-400"} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-gray-100 mt-auto">
            <Link
              to="/admin/profile"
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${activePage === "Profile"
                ? "bg-[#fff5eb] border-orange-200/60"
                : "border-transparent hover:bg-gray-50 hover:border-gray-200/70"
                }`}
            >
              <div className="w-9 h-9 rounded-full bg-[#fff5eb] border border-orange-100 flex items-center justify-center text-[#ff5e00] text-sm font-semibold shrink-0">
                A
              </div>
              <div className="flex-1 min-w-0">
                <span className={`block text-sm font-medium truncate transition-colors ${activePage === "Profile" ? "text-[#ff5e00]" : "text-gray-900"}`}>
                  Admin
                </span>
                <p className="text-xs text-gray-500 truncate">{user?.email || "Administrator"}</p>
              </div>
              <ChevronRight size={15} className={activePage === "Profile" ? "text-[#ff5e00] shrink-0" : "text-gray-400 shrink-0"} />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
