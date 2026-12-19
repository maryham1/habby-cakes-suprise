
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Package,
  Search,
  CheckCircle2,
  Clock3,
  Truck,
  MapPin,
  CreditCard,
  RefreshCw,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";

import {
  trackOrder,
  type TrackedOrder,
} from "../services/tracking.service";

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string | null) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-NG", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: "Order Pending",
    PROCESSING: "Processing",
    DISPATCHED: "Dispatched",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return labels[status.toUpperCase()] || status;
};

const getPaymentLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: "Payment Pending",
    PAID: "Payment Successful",
    FAILED: "Payment Failed",
    REFUNDED: "Refunded",
  };

  return labels[status.toUpperCase()] || status;
};

const orderSteps = [
  {
    status: "PENDING",
    title: "Order Confirmed",
    description: "Your order has been received.",
    icon: Package,
  },
  {
    status: "PROCESSING",
    title: "Processing",
    description: "Your order is being prepared.",
    icon: ShoppingBag,
  },
  {
    status: "DISPATCHED",
    title: "Dispatched",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    title: "Delivered",
    description: "Your order has been delivered.",
    icon: CheckCircle2,
  },
];

const statusOrder = [
  "PENDING",
  "PROCESSING",
  "DISPATCHED",
  "DELIVERED",
];

const TrackOrderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [trackingCode, setTrackingCode] = useState(
    searchParams.get("code") || "",
  );

  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const searchCode = searchParams.get("code") || "";

  useEffect(() => {
    setTrackingCode(searchCode);

    if (!searchCode.trim()) {
      setOrder(null);
      setError("");
      return;
    }

    let cancelled = false;

    const fetchOrder = async () => {
      setIsLoading(true);
      setError("");
      setOrder(null);

      try {
        const result = await trackOrder(searchCode);

        if (!cancelled) {
          setOrder(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to find your order. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [searchCode]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const code = trackingCode.trim().toUpperCase();

    if (!code) {
      setError("Please enter your tracking code.");
      return;
    }

    setSearchParams({ code });
  };

  const handleRefresh = () => {
    if (searchCode) {
      setSearchParams({
        code: searchCode,
        refresh: Date.now().toString(),
      });
    }
  };

  const currentStatus = order?.status.toUpperCase() || "";

  const currentStepIndex = statusOrder.indexOf(currentStatus);

  const isCancelled = currentStatus === "CANCELLED";

  const paymentIsSuccessful =
    order?.paymentStatus.toUpperCase() === "PAID";

  return (
    <main className="min-h-screen bg-[#F7F9FF] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl">
        {/* HEADER */}
        <div className="mt-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF5FF] text-[#1765D1]">
            <Package size={32} />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-[#021C73] sm:text-4xl">
            Track Your Order
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-gray-500 sm:text-base">
            Your order matters to us. Enter your tracking code
            to see the latest update on your Habby Cakes & Surprise
            order.
          </p>
        </div>

        {/* TRACKING FORM */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
          <form onSubmit={handleSubmit}>
            <label
              htmlFor="trackingCode"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Order Tracking Code
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="trackingCode"
                type="text"
                value={trackingCode}
                onChange={(event) =>
                  setTrackingCode(event.target.value.toUpperCase())
                }
                placeholder="Enter your tracking code"
                className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search size={18} />
                Track Order
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Your tracking code can be found in your order
              confirmation email.
            </p>
          </form>
        </div>

        {/* LOADING */}
        {isLoading && (
          <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#1765D1]" />

            <p className="mt-4 text-sm font-medium text-gray-600">
              Looking up your order...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!isLoading && error && (
          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-5">
            <AlertCircle
              className="mt-0.5 shrink-0 text-red-600"
              size={21}
            />

            <div>
              <p className="font-semibold text-red-700">
                Unable to find your order
              </p>

              <p className="mt-1 text-sm leading-6 text-red-600">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* ORDER DETAILS */}
        {!isLoading && order && (
          <div className="mt-7 space-y-6">
            {/* ORDER HEADER */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    Tracking Code
                  </p>

                  <h2 className="mt-2 break-all text-xl font-bold tracking-wide text-[#021C73] sm:text-2xl">
                    {order.trackingCode}
                  </h2>

                  <p className="mt-2 text-xs text-gray-500">
                    Order placed: {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      isCancelled
                        ? "bg-red-50 text-red-600"
                        : currentStatus === "DELIVERED"
                          ? "bg-green-50 text-green-700"
                          : "bg-blue-50 text-[#1765D1]"
                    }`}
                  >
                    {getStatusLabel(order.status)}
                  </span>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                  >
                    <RefreshCw size={14} />
                    Refresh
                  </button>
                </div>
              </div>
            </section>

            {/* PAYMENT STATUS */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1765D1]">
                  <CreditCard size={21} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Payment Status
                  </p>

                  <p
                    className={`mt-1 text-sm font-bold ${
                      paymentIsSuccessful
                        ? "text-green-600"
                        : "text-amber-600"
                    }`}
                  >
                    {getPaymentLabel(order.paymentStatus)}
                  </p>
                </div>
              </div>

              {order.paidAt && (
                <p className="mt-4 text-xs text-gray-500">
                  Payment received: {formatDate(order.paidAt)}
                </p>
              )}
            </section>

            {/* ORDER PROGRESS */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h3 className="text-lg font-bold text-[#021C73]">
                Order Progress
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Follow your order as it moves through each stage.
              </p>

              {isCancelled ? (
                <div className="mt-6 rounded-xl bg-red-50 p-5">
                  <div className="flex items-center gap-2 font-semibold text-red-600">
                    <AlertCircle size={20} />
                    This order has been cancelled.
                  </div>
                </div>
              ) : (
                <div className="mt-7 space-y-7">
                  {orderSteps.map((step, index) => {
                    const Icon = step.icon;
                    const isCompleted =
                      currentStepIndex >= index && currentStepIndex !== -1;
                    const isCurrent = currentStepIndex === index;

                    return (
                      <div key={step.status} className="relative flex gap-4">
                        {index !== orderSteps.length - 1 && (
                          <div
                            className={`absolute left-5 top-11 h-10 w-0.5 ${
                              isCompleted
                                ? "bg-green-500"
                                : "bg-gray-200"
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            isCompleted
                              ? "bg-green-100 text-green-600"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <Icon size={19} />
                        </div>

                        <div className="pt-1">
                          <p
                            className={`text-sm font-semibold ${
                              isCurrent
                                ? "text-[#1765D1]"
                                : isCompleted
                                  ? "text-gray-800"
                                  : "text-gray-400"
                            }`}
                          >
                            {step.title}
                            {isCurrent && (
                              <span className="ml-2 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-[#1765D1]">
                                CURRENT
                              </span>
                            )}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {currentStatus === "PENDING" &&
                !paymentIsSuccessful && (
                  <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-700">
                    Your payment is still pending. Your order will
                    proceed to processing once payment has been
                    confirmed.
                  </p>
                )}
            </section>

            {/* ORDER ITEMS */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h3 className="text-lg font-bold text-[#021C73]">
                Order Summary
              </h3>

              <div className="mt-5 divide-y divide-gray-100">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.treatName}-${index}`}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-gray-800">
                        {item.treatName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatNaira(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-gray-800">
                      {formatNaira(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-3 border-t border-gray-100 pt-5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatNaira(order.subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Delivery fee</span>
                  <span>{formatNaira(order.deliveryFee)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-4 text-base font-bold text-[#021C73]">
                  <span>Total Amount</span>
                  <span>{formatNaira(order.totalAmount)}</span>
                </div>
              </div>
            </section>

            {/* DELIVERY MESSAGE */}
            <section className="rounded-2xl bg-[#021C73] p-6 text-white sm:p-7">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 shrink-0 text-[#B9D5FF]" />

                <div>
                  <h3 className="font-semibold">
                    Thank you for shopping with us!
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-blue-100">
                    We appreciate your order. Keep your tracking
                    code safe and revisit this page whenever you
                    want to check for updates.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* EMPTY STATE */}
        {!isLoading && !error && !order && !searchCode && (
          <div className="mt-7 rounded-2xl border border-gray-100 bg-white px-6 py-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
              <Clock3 size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-[#021C73]">
              Waiting for your tracking code
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Enter the tracking code sent to your email after
              completing your order to see its latest status.
            </p>
          </div>
        )}

        {/* FOOTER */}
        <p className="mt-10 text-center text-xs text-gray-400">
          Habby Cakes &amp; Surprise · Making every celebration
          sweeter.
        </p>
      </div>
    </main>
  );
};

export default TrackOrderPage;
