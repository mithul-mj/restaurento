import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../admin/Sidebar';
import { Menu } from 'lucide-react';
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "../ErrorFallback";

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();

    const getActivePage = () => {
        const path = location.pathname;
        if (path === '/admin/dashboard') return 'Dashboard';
        if (path.startsWith('/admin/restaurants')) return 'Restaurants';
        if (path.startsWith('/admin/users')) return 'Users';
        if (path.startsWith('/admin/reports')) return 'Reports';
        if (path.startsWith('/admin/bookings')) return 'Bookings';
        if (path.startsWith('/admin/finance')) return 'Payments & Revenue';
        if (path.startsWith('/admin/coupons')) return 'Coupons';
        if (path.startsWith('/admin/banners')) return 'Banners';
        if (path.startsWith('/admin/profile')) return 'Profile';
        return 'Dashboard';
    };

    const activePage = getActivePage();

    return (
        <div className="flex min-h-screen bg-[#f8f9fb] text-gray-900 font-admin antialiased">
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                activePage={activePage}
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
                        onClick={() => setIsSidebarOpen(true)}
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

export default AdminLayout;
