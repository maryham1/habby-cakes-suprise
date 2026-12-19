
import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock3,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { verifyPayment } from "../services/payment.service";

interface PendingOrder {
  orderId: string;
  trackingCode: string;
  totalAmount: number;
  paymentReference: string;
}

const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const reference = searchParams.get("reference")?.trim() ?? "";

  let pendingOrder: PendingOrder | null = null;

  try {
    const saved = sessionStorage.getItem("habby_pending_order");

    pendingOrder = saved
      ? (JSON.parse(saved) as PendingOrder)
      : null;
  } catch {
    pendingOrder = null;
  }

  const paymentQuery = useQuery({
    queryKey: ["verify-paystack-payment", reference],
    queryFn: () => verifyPayment(reference),
    enabled: Boolean(reference),
    retry: 2,
    retryDelay: 2000,
    refetchOnWindowFocus: false,
  });

  const isPaid =
    paymentQuery.data?.success === true &&
    paymentQuery.data.data?.status === "PAID";

  useEffect(() => {
    if (isPaid) {
      clearCart();
    }
  }, [isPaid, clearCart]);

  const formatPrice = (price: number) =>
    `₦${price.toLocaleString("en-NG")}`;

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F8FAFF] px-5 py-24">
      <div className="w-full max-w-xl rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-sm sm:p-12">

        {isPaid ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
              <CheckCircle2 size={42} />
            </div>

            <h1 className="mt-6 font-serif text-3xl font-bold text-[#021C73]">
              Payment Successful!
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Thank you for ordering from Habby Cakes & Surprise.
              Your payment has been verified successfully, and
              your order is now confirmed.
            </p>

            {pendingOrder && (
              <div className="mt-7 space-y-4 rounded-2xl bg-[#EFF5FF] p-5 text-left">
                <div>
                  <p className="text-xs font-semibold uppercase text-[#1765D1]">
                    Your Tracking Code
                  </p>

                  <p className="mt-2 break-all text-xl font-bold text-[#021C73]">
                    {pendingOrder.trackingCode}
                  </p>
                </div>

                <div className="border-t border-blue-200 pt-3">
                  <p className="text-xs text-slate-500">
                    Amount Paid
                  </p>

                  <p className="mt-1 text-lg font-bold text-[#021C73]">
                    {formatPrice(pendingOrder.totalAmount)}
                  </p>
                </div>
              </div>
            )}

            <p className="mt-5 text-xs text-slate-500">
              Please keep your tracking code for future order enquiries.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex rounded-full bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1765D1]"
            >
              Continue Shopping
            </Link>
          </>
        ) : !reference ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertCircle size={42} />
            </div>

            <h1 className="mt-6 font-serif text-2xl font-bold text-[#021C73]">
              Payment Reference Missing
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              We couldn't find a payment reference in the return
              URL. Your payment has not been confirmed on this page.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex rounded-full bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1765D1]"
            >
              Return to Shop
            </Link>
          </>
        ) : paymentQuery.isPending ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
              <LoaderCircle size={42} className="animate-spin" />
            </div>

            <h1 className="mt-6 font-serif text-2xl font-bold text-[#021C73]">
              Verifying Your Payment
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              Please wait while we confirm your payment with
              Paystack. Do not close this page.
            </p>

            {pendingOrder?.trackingCode && (
              <p className="mt-5 text-sm text-slate-500">
                Tracking Code:{" "}
                <span className="font-semibold text-[#021C73]">
                  {pendingOrder.trackingCode}
                </span>
              </p>
            )}
          </>
        ) : (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock3 size={42} />
            </div>

            <h1 className="mt-6 font-serif text-2xl font-bold text-[#021C73]">
              Payment Not Yet Confirmed
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              We couldn't confirm your payment yet. This doesn't
              necessarily mean your payment failed. Please try
              checking again before making another payment.
            </p>

            {pendingOrder?.trackingCode && (
              <div className="mt-6 rounded-2xl bg-[#EFF5FF] p-5">
                <p className="text-xs font-semibold uppercase text-[#1765D1]">
                  Your Tracking Code
                </p>

                <p className="mt-2 break-all text-xl font-bold text-[#021C73]">
                  {pendingOrder.trackingCode}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => paymentQuery.refetch()}
              disabled={paymentQuery.isFetching}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1765D1] disabled:opacity-60"
            >
              {paymentQuery.isFetching && (
                <LoaderCircle size={17} className="animate-spin" />
              )}
              Check Payment Again
            </button>

            <Link
              to="/shop"
              className="mt-4 inline-block text-sm font-semibold text-[#1765D1]"
            >
              Continue Shopping
            </Link>
          </>
        )}
      </div>
    </section>
  );
};

export default PaymentSuccessPage;
