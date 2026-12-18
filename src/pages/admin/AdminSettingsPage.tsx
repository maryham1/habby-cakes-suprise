
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save, Truck, Info } from "lucide-react";

import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/settings.service";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const AdminSettingsPage = () => {
  const queryClient = useQueryClient();
  const [deliveryFee, setDeliveryFee] = useState("1500");
  const [message, setMessage] = useState("");

  const settingsQuery = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getAdminSettings,
  });

  useEffect(() => {
    if (settingsQuery.data) {
      setDeliveryFee(String(settingsQuery.data.data.deliveryFee));
    }
  }, [settingsQuery.data]);

  const updateMutation = useMutation({
    mutationFn: updateAdminSettings,
    onSuccess: async (response) => {
      setDeliveryFee(String(response.data.deliveryFee));
      setMessage("Delivery fee updated successfully.");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-settings"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["public-delivery-fee"],
        }),
      ]);
    },
    onError: (error: Error) => {
      setMessage(error.message || "Unable to update delivery fee.");
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    const amount = Number(deliveryFee);

    if (
      !Number.isSafeInteger(amount) ||
      amount < 0 ||
      amount > 1_000_000
    ) {
      setMessage("Enter a whole amount between ₦0 and ₦1,000,000.");
      return;
    }

    updateMutation.mutate(amount);
  };

  if (settingsQuery.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-[#1765D1]" size={30} />
      </div>
    );
  }

  if (settingsQuery.isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6">
        <h2 className="font-semibold text-gray-900">
          Unable to load store settings
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          {settingsQuery.error.message}
        </p>
        <button
          onClick={() => settingsQuery.refetch()}
          className="mt-4 rounded-lg bg-[#021C73] px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Store Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your store's delivery charges and preferences.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-gray-100 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1765D1]">
            <Truck size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Delivery Fee
            </h2>
            <p className="text-sm text-gray-500">
              Set the delivery charge customers pay per order.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div>
            <label
              htmlFor="deliveryFee"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Delivery fee (₦)
            </label>

            <div className="relative max-w-md">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-gray-500">
                ₦
              </span>

              <input
                id="deliveryFee"
                type="number"
                min="0"
                max="1000000"
                step="1"
                value={deliveryFee}
                onChange={(event) => setDeliveryFee(event.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Enter a whole amount in naira. You can set ₦0 for free delivery.
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 shrink-0 text-[#1765D1]" size={19} />

              <div>
                <p className="text-sm font-semibold text-[#021C73]">
                  Current delivery fee
                </p>
                <p className="mt-1 text-xl font-bold text-[#021C73]">
                  {formatCurrency(settingsQuery.data.data.deliveryFee)}
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Changes apply to new orders only. Orders already placed
                  will keep their original delivery fee.
                </p>
              </div>
            </div>
          </div>

          {message && (
            <p
              role="status"
              className={`text-sm ${
                updateMutation.isError ? "text-red-600" : "text-green-700"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AdminSettingsPage;
