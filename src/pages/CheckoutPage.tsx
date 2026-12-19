
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { LoaderCircle, LockKeyhole } from "lucide-react";

import { useCart } from "../context/CartContext";
import { createGuestOrder } from "../services/order.service";

type CheckoutField =
  | "fullName"
  | "email"
  | "phoneNumber"
  | "deliveryAddress";

type CheckoutErrors = Partial<Record<CheckoutField, string>>;

const CheckoutPage = () => {
  const { items, subtotal, deliveryFee, total } = useCart();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    deliveryAddress: "",
  });

  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [errorMessage, setErrorMessage] = useState("");

  const formatPrice = (price: number) =>
    `₦${price.toLocaleString("en-NG")}`;

  const validateField = (
    name: CheckoutField,
    value: string,
  ): string => {
    const trimmedValue = value.trim();

    switch (name) {
      case "fullName":
        if (!trimmedValue) return "Please enter your full name.";
        if (trimmedValue.length < 2)
          return "Your name must contain at least 2 characters.";
        if (trimmedValue.length > 100)
          return "Your name cannot exceed 100 characters.";
        return "";

      case "email":
        if (!trimmedValue) return "Please enter your email address.";
        if (trimmedValue.length > 254)
          return "Email address is too long.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue))
          return "Please enter a valid email address.";
        return "";

      case "phoneNumber":
        if (!trimmedValue) return "Please enter your phone number.";
        if (trimmedValue.length > 20)
          return "Phone number cannot exceed 20 characters.";
        if (!/^\+?[\d\s()-]{7,20}$/.test(trimmedValue))
          return "Please enter a valid phone number.";
        return "";

      case "deliveryAddress":
        if (!trimmedValue) return "Please enter your delivery address.";
        if (trimmedValue.length < 5)
          return "Delivery address must contain at least 5 characters.";
        if (trimmedValue.length > 500)
          return "Delivery address cannot exceed 500 characters.";
        return "";

      default:
        return "";
    }
  };

  const validateForm = (): boolean => {
    const newErrors: CheckoutErrors = {};

    (Object.keys(form) as CheckoutField[]).forEach((field) => {
      const error = validateField(field, form[field]);

      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const checkoutMutation = useMutation({
    mutationFn: createGuestOrder,

    onSuccess: (response) => {
      const order = response.data;

      if (!order.checkoutUrl) {
        setErrorMessage(
          "We couldn't generate your secure payment link. Please try again.",
        );
        return;
      }

      try {
        sessionStorage.setItem(
          "habby_pending_order",
          JSON.stringify({
            orderId: order.orderId,
            trackingCode: order.trackingCode,
            totalAmount: order.totalAmount,
            paymentReference: order.paymentReference,
          }),
        );
      } catch {
        setErrorMessage(
          "Unable to save your order information. Please enable session storage and try again.",
        );
        return;
      }

      window.location.assign(order.checkoutUrl);
    },

    onError: (error: Error) => {
      setErrorMessage(
        error.message || "Unable to create your order. Please try again.",
      );
    },
  });

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    const field = name as CheckoutField;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, value) || undefined,
      }));
    }

    setErrorMessage("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (items.length === 0) {
      setErrorMessage("Your cart is empty.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    checkoutMutation.mutate({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phoneNumber: form.phoneNumber.trim(),
      deliveryAddress: form.deliveryAddress.trim(),
      items: items.map((item) => ({
        treatId: item.treat.id,
        quantity: item.quantity,
      })),
    });
  };

  const inputClass = (field: CheckoutField) =>
    `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 ${
      errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
        : "border-blue-100 focus:border-[#1765D1] focus:ring-blue-100"
    }`;

  const ErrorText = ({ field }: { field: CheckoutField }) =>
    errors[field] ? (
      <p className="mt-2 text-xs font-medium text-red-600" role="alert">
        {errors[field]}
      </p>
    ) : null;

  if (items.length === 0) {
    return (
      <section className="min-h-screen bg-[#F8FAFF] px-5 pt-36 text-center">
        <h1 className="font-serif text-2xl font-bold text-[#021C73]">
          Your cart is empty
        </h1>

        <Link
          to="/shop"
          className="mt-5 inline-block rounded-full bg-[#021C73] px-6 py-3 text-sm font-semibold text-white"
        >
          Return to Shop
        </Link>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#F8FAFF] px-5 pb-20 pt-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1765D1]">
            Habby Cakes & Surprise
          </span>

          <h1 className="mt-3 font-serif text-3xl font-bold text-[#021C73] md:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Enter your delivery information to continue to payment.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-8"
          >
            <h2 className="font-serif text-xl font-bold text-[#021C73]">
              Your Information
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              No account is required to place an order.
            </p>

            <div className="mt-7 space-y-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-[#021C73]"
                >
                  Full Name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  maxLength={100}
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  aria-invalid={!!errors.fullName}
                  aria-describedby={
                    errors.fullName ? "fullName-error" : undefined
                  }
                  className={inputClass("fullName")}
                />

                <ErrorText field="fullName" />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#021C73]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email ? "email-error" : undefined
                  }
                  className={inputClass("email")}
                />

                <ErrorText field="email" />
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="mb-2 block text-sm font-semibold text-[#021C73]"
                >
                  Phone Number
                </label>

                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  maxLength={20}
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="+234..."
                  autoComplete="tel"
                  aria-invalid={!!errors.phoneNumber}
                  aria-describedby={
                    errors.phoneNumber ? "phoneNumber-error" : undefined
                  }
                  className={inputClass("phoneNumber")}
                />

                <ErrorText field="phoneNumber" />
              </div>

              {/* Delivery Address */}
              <div>
                <label
                  htmlFor="deliveryAddress"
                  className="mb-2 block text-sm font-semibold text-[#021C73]"
                >
                  Delivery Address
                </label>

                <textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  maxLength={500}
                  rows={4}
                  value={form.deliveryAddress}
                  onChange={handleChange}
                  placeholder="Enter your complete delivery address"
                  autoComplete="street-address"
                  aria-invalid={!!errors.deliveryAddress}
                  aria-describedby={
                    errors.deliveryAddress
                      ? "deliveryAddress-error"
                      : undefined
                  }
                  className={`${inputClass("deliveryAddress")} resize-y`}
                />

                <ErrorText field="deliveryAddress" />
              </div>
            </div>

            {/* General Checkout Error */}
            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={checkoutMutation.isPending}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#021C73] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkoutMutation.isPending ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Preparing secure checkout...
                </>
              ) : (
                <>
                  <LockKeyhole size={17} />
                  Continue to Payment
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
              You will be redirected to Paystack's secure payment page to
              complete your payment.
            </p>
          </form>

          {/* Order Summary */}
          <aside className="h-fit rounded-3xl border border-blue-100 bg-white p-6">
            <h2 className="font-serif text-xl font-bold text-[#021C73]">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4">
              {items.map(({ treat, quantity }) => (
                <div
                  key={treat.id}
                  className="flex items-center gap-3"
                >
                  <img
                    src={treat.image}
                    alt={treat.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#021C73]">
                      {treat.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      Quantity: {quantity}
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-[#021C73]">
                    {formatPrice(treat.price * quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-4 border-t border-blue-100 pt-5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>

              <div className="flex justify-between border-t border-blue-100 pt-4 font-bold text-[#021C73]">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default CheckoutPage;
