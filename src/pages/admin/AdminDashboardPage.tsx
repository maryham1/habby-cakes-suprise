
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  ShoppingBag,
  CreditCard,
  Clock,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getDashboardStats } from "../../services/admin.service";

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const AdminDashboardPage = () => {
  const {
    data: stats,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: getDashboardStats,
  });

  const cards = [
    {
      title: "Total Treats",
      value: stats?.totalTreats ?? 0,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Paid Orders",
      value: stats?.paidOrders ?? 0,
      icon: CreditCard,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Payments",
      value: stats?.pendingPayments ?? 0,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  if (isError) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="font-semibold text-red-600">
          Unable to load dashboard statistics.
        </p>
        <button
          onClick={() => void refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#021C73] px-4 py-2 text-sm text-white"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#021C73]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome to your Habby Cakes store management dashboard.
          </p>
        </div>

        <Link
          to="/admin/treats"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
        >
          <Package size={18} />
          Manage Treats
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-5 grid-cols-2  sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-white shadow-sm"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-5 grid-cols-2 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={21} />
                    </div>
                  </div>

                  <h2 className="mt-5 text-3xl font-bold text-gray-900">
                    {card.value.toLocaleString("en-NG")}
                  </h2>
                </div>
              );
            })}
          </div>

          <div className="grid gap-5  lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <TrendingUp size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Total Revenue
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    {formatNaira(stats?.totalRevenue ?? 0)}
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Based on successfully paid orders.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <AlertTriangle size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Low Stock Treats
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    {stats?.lowStockTreats ?? 0}
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Active products with five or fewer items remaining.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900">
              Store Management
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Manage your products and customer orders.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/admin/treats"
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-[#021C73] transition hover:bg-blue-50"
              >
                Manage products
              </Link>

              <Link
                to="/admin/orders"
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-[#021C73] transition hover:bg-blue-50"
              >
                View orders
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
