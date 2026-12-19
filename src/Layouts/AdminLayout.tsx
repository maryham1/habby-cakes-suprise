
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
  Menu,
  Users,
} from "lucide-react";
import { useState } from "react";

import { clearAdminToken } from "../services/api";
import { getAdminProfile } from "../services/admin.service";

const navigation = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Treats",
    path: "/admin/treats",
    icon: Package,
  },
  {
    name: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    name: "Manage Admins",
    path: "/admin/admins",
    icon: Users,
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings,
  },
];

const getInitials = (name: string) => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const AdminLayout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: admin } = useQuery({
    queryKey: ["admin-profile"],
    queryFn: getAdminProfile,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const adminName = admin?.name || "Administrator";
  const adminInitials = getInitials(adminName) || "A";

  const handleLogout = () => {
    clearAdminToken();
    queryClient.clear();
    navigate("/admin/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#021C73] text-white">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <img
          src="/images/logo.png"
          alt="Habby Cakes"
          className="h-11 w-11 rounded-full bg-white object-contain p-1"
        />

        <div>
          <h2 className="text-sm font-bold">Habby Cakes</h2>
          <p className="text-xs text-blue-200">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-7">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-[#021C73] shadow-lg"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-blue-100 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FC]">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 w-72">
            {sidebar}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:pl-64">
        {/* TOP NAVIGATION */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                Administration
              </p>
              <p className="text-xs text-gray-500">
                Manage your store
              </p>
            </div>
          </div>

          {/* MOBILE LOGOUT */}
          {/* <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 lg:hidden"
          >
            <LogOut size={16} />
            Exit
          </button> */}

          {/* ADMIN PROFILE */}
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                {adminName}
              </p>
              <p className="text-xs text-gray-500">
                Habby Cakes & Surprise
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCEAFF] text-sm font-bold text-[#021C73]">
              {adminInitials}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
