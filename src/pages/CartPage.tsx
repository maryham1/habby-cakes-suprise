
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

import { useCart } from "../context/CartContext";

const CartPage = () => {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const formatPrice = (price: number) =>
    `₦${price.toLocaleString("en-NG")}`;

  return (
    <section className="min-h-screen bg-[#F8FAFF] px-5 pb-20 pt-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1765D1]">
            Habby Cakes & Surprise
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#021C73] md:text-4xl">
            Your Shopping Cart
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review your goodies before proceeding to checkout.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-blue-100 bg-white px-6 py-20 text-center">
            <ShoppingBag size={42} className="mx-auto text-[#1765D1]" />

            <h2 className="mt-5 font-serif text-2xl font-bold text-[#021C73]">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              You haven't added any goodies yet.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex rounded-full bg-[#021C73] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1765D1]"
            >
              Explore Our Shop
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
            <div className="space-y-4">
              {items.map(({ treat, quantity }) => (
                <article
                  key={treat.id}
                  className="flex gap-4 rounded-2xl border border-blue-100 bg-white p-4"
                >
                  <img
                    src={treat.image}
                    alt={treat.name}
                    className="h-24 w-24 rounded-xl bg-blue-50 object-cover sm:h-32 sm:w-32"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-[#1765D1]">
                          {treat.subcategory ?? treat.category}
                        </p>
                        <h3 className="mt-1 font-bold text-[#021C73]">
                          {treat.name}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-[#021C73]">
                          {formatPrice(treat.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(treat.id)}
                        aria-label={`Remove ${treat.name}`}
                        className="rounded-full p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        onClick={() =>
                          updateQuantity(treat.id, quantity - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-100 text-[#021C73] disabled:opacity-40"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-5 text-center text-sm font-bold text-[#021C73]">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        disabled={quantity >= treat.stock}
                        onClick={() =>
                          updateQuantity(treat.id, quantity + 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-100 text-[#021C73] disabled:opacity-40"
                      >
                        <Plus size={14} />
                      </button>

                      <span className="ml-auto text-sm font-bold text-[#021C73]">
                        {formatPrice(treat.price * quantity)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}

              <Link
                to="/shop"
                className="inline-block pt-2 text-sm font-semibold text-[#1765D1] hover:underline"
              >
                ← Continue shopping
              </Link>
            </div>

            <aside className="h-fit rounded-3xl border border-blue-100 bg-white p-6">
              <h2 className="font-serif text-xl font-bold text-[#021C73]">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-3 text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between gap-3 text-slate-600">
                  <span>Delivery fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>

                <div className="border-t border-blue-100 pt-4">
                  <div className="flex justify-between gap-3 font-bold text-[#021C73]">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <Link
                to="/checkout"
                className="mt-7 flex w-full justify-center rounded-full bg-[#021C73] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
              >
                Proceed to Checkout
              </Link>

              {/* <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                Secure payment is completed through Bachs.
              </p> */}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;
