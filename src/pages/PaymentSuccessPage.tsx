
import { Link } from "react-router-dom";
import { CheckCircle2, Clock3 } from "lucide-react";
import { useEffect } from "react";

import { useCart } from "../context/CartContext";

interface PendingOrder {
  orderId: string;
  trackingCode: string;
  totalAmount: number;
}

const PaymentSuccessPage = () => {
  const { clearCart } = useCart();

  let pendingOrder: PendingOrder | null = null;

  try {
    const saved = sessionStorage.getItem("habby_pending_order");
    pendingOrder = saved ? JSON.parse(saved) as PendingOrder : null;
  } catch {
    pendingOrder = null;
  }

  useEffect(() => {
    // This only clears the local cart. The webhook is responsible
    // for confirming payment on the backend.
    clearCart();
  }, [clearCart]);

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F8FAFF] px-5 py-24">
      <div className="w-full max-w-xl rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
          <CheckCircle2 size={42} />
        </div>

        <h1 className="mt-6 font-serif text-3xl font-bold text-[#021C73]">
          Thank You for Your Order!
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-600">
          You have returned from the payment page. We are checking your payment
          confirmation. Your order will only be marked as paid after our
          payment provider confirms it.
        </p>

        {pendingOrder ? (
          <div className="mt-7 rounded-2xl bg-[#EFF5FF] p-5 text-left">
            <p className="text-xs font-semibold uppercase text-[#1765D1]">
              Your Tracking Code
            </p>
            <p className="mt-2 break-all text-xl font-bold text-[#021C73]">
              {pendingOrder.trackingCode}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Keep this code to track your order.
            </p>
          </div>
        ) : (
          <div className="mt-6 flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-left text-sm text-[#021C73]">
            <Clock3 size={20} className="shrink-0" />
            Keep your order reference or confirmation email for tracking.
          </div>
        )}

        <Link
          to="/shop"
          className="mt-8 inline-flex rounded-full bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1765D1]"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
};

export default PaymentSuccessPage;
