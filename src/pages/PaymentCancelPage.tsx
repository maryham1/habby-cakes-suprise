
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";

const PaymentCancelPage = () => {
  let trackingCode = "";

  try {
    const saved = sessionStorage.getItem("habby_pending_order");

    if (saved) {
      trackingCode = JSON.parse(saved).trackingCode ?? "";
    }
  } catch {
    trackingCode = "";
  }

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F8FAFF] px-5 py-24">
      <div className="w-full max-w-xl rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle size={42} />
        </div>

        <h1 className="mt-6 font-serif text-3xl font-bold text-[#021C73]">
          Payment Not Completed
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-600">
          Your payment process was cancelled or wasn't completed. Your order
          may still be awaiting payment, and its stock reservation will expire
          according to our checkout policy.
        </p>

        {trackingCode && (
          <div className="mt-7 rounded-2xl bg-[#EFF5FF] p-5">
            <p className="text-xs font-semibold uppercase text-[#1765D1]">
              Your Order Tracking Code
            </p>
            <p className="mt-2 text-xl font-bold text-[#021C73]">
              {trackingCode}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/cart"
            className="rounded-full bg-[#021C73] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1765D1]"
          >
            Return to Cart
          </Link>

          <Link
            to="/shop"
            className="rounded-full border border-blue-200 px-7 py-3.5 text-sm font-semibold text-[#021C73] hover:bg-blue-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PaymentCancelPage;
