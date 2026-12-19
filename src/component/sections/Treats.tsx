
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, X, Package, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import { getShopTreats } from "../../services/shop.service";
import { useCart } from "../../context/CartContext";
import type { Treat } from "../../types/treat";

const Treats = () => {
  const [selectedTreat, setSelectedTreat] = useState<Treat | null>(null);
  const [cartMessage, setCartMessage] = useState("");

  const { addToCart } = useCart();

  // Fetch products from the backend
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["homepage-popular-treats"],
    queryFn: () =>
      getShopTreats({
        page: 1,
        limit: 50,
      }),
  });

  // Display a maximum of 5 active products
  const popularTreats = (data?.data ?? [])
    .filter((treat) => treat.isActive)
    .slice(0, 5);

  const formatPrice = (price: number) =>
    `₦${price.toLocaleString("en-NG")}`;

  const isOutOfStock = (treat: Treat) => treat.stock <= 0;

  const handleAddToCart = (treat: Treat) => {
    if (!treat.isActive || isOutOfStock(treat)) return;

    addToCart(treat);

    setCartMessage(`${treat.name} added to your cart.`);

    window.setTimeout(() => {
      setCartMessage("");
    }, 2500);
  };

  return (
    <>
      <section
        id="treats"
        className="bg-white px-5 py-10 md:px-8 lg:px-10 lg:py-15"
      >
        <div className="mx-auto max-w-7xl">

          {/* SECTION HEADING */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#021C73] md:text-4xl">
                Our Popular Treats
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                A taste of what we offer. Explore more in our shop.
              </p>
            </div>

            <Link
              to="/shop"
              className="flex items-center gap-2 text-sm font-semibold text-[#021C73] transition hover:text-[#1765D1]"
            >
              View More
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* CART MESSAGE */}
          {cartMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
            >
              {cartMessage}
            </div>
          )}

          {/* LOADING STATE */}
          {isLoading ? (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-blue-50 bg-white"
                >
                  <div className="h-36 bg-blue-50 sm:h-44" />

                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 rounded bg-blue-50" />
                    <div className="h-4 w-3/4 rounded bg-blue-50" />
                    <div className="h-3 w-full rounded bg-blue-50" />
                    <div className="h-9 rounded-full bg-blue-50" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            /* ERROR STATE */
            <div className="py-16 text-center">
              <h3 className="font-serif text-xl font-bold text-[#021C73]">
                Unable to load our popular treats
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          ) : popularTreats.length > 0 ? (
            /* PRODUCT CARDS */
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {popularTreats.map((treat) => (
                <article
                  key={treat.id}
                  className="group overflow-hidden rounded-2xl border border-blue-50 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* PRODUCT IMAGE AND DETAILS */}
                  <button
                    type="button"
                    onClick={() => setSelectedTreat(treat)}
                    className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-[#1765D1]"
                  >
                    <div className="relative h-36 overflow-hidden bg-[#EFF5FF] sm:h-44">
                      <img
                        src={treat.image}
                        alt={treat.name}
                        loading="lazy"
                        className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                          isOutOfStock(treat) ? "opacity-60" : ""
                        }`}
                      />

                      {isOutOfStock(treat) && (
                        <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <div className="p-3 sm:p-4">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#1765D1]">
                        {treat.subcategory ?? treat.category}
                      </span>

                      <h3 className="mt-1 line-clamp-1 text-sm font-bold text-[#021C73]">
                        {treat.name}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">
                        {treat.description}
                      </p>

                      <p className="mt-4 text-sm font-bold text-[#021C73]">
                        {formatPrice(treat.price)}
                      </p>
                    </div>
                  </button>

                  {/* ADD TO CART */}
                  <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                    <button
                      type="button"
                      disabled={isOutOfStock(treat) || !treat.isActive}
                      onClick={() => handleAddToCart(treat)}
                      className={`flex w-full items-center justify-center rounded-full px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                        isOutOfStock(treat) || !treat.isActive
                          ? "cursor-not-allowed bg-slate-200 text-slate-500"
                          : "bg-[#021C73] text-white hover:bg-[#1765D1]"
                      }`}
                    >
                      {isOutOfStock(treat)
                        ? "Out of Stock"
                        : "Add to Cart"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <Package size={26} />
              </div>

              <h3 className="mt-4 font-serif text-xl font-bold text-[#021C73]">
                Our Treats Are Coming Soon
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                We're preparing something special for you.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
              >
                Explore Our Shop
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* PRODUCT DETAILS MODAL */}
      {selectedTreat && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTreat(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="treat-modal-title"
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setSelectedTreat(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#021C73] shadow-md transition hover:bg-blue-50"
            >
              <X size={21} />
            </button>

            {/* PRODUCT IMAGE */}
            <div className="relative h-64 overflow-hidden bg-[#EFF5FF] sm:h-80">
              <img
                src={selectedTreat.image}
                alt={selectedTreat.name}
                className={`h-full w-full object-cover ${
                  isOutOfStock(selectedTreat) ? "opacity-60" : ""
                }`}
              />

              {isOutOfStock(selectedTreat) && (
                <span className="absolute left-4 top-4 rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
                  Out of Stock
                </span>
              )}
            </div>

            {/* PRODUCT DETAILS */}
            <div className="p-6 sm:p-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#1765D1]">
                {selectedTreat.subcategory ?? selectedTreat.category}
              </span>

              <h2
                id="treat-modal-title"
                className="mt-2 font-serif text-2xl font-bold text-[#021C73] sm:text-3xl"
              >
                {selectedTreat.name}
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                {selectedTreat.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-blue-100 pt-5">
                <div>
                  <p className="text-xs text-slate-500">Price</p>

                  <p className="mt-1 text-xl font-bold text-[#021C73]">
                    {formatPrice(selectedTreat.price)}
                  </p>

                  {isOutOfStock(selectedTreat) && (
                    <p className="mt-2 text-xs font-semibold text-red-600">
                      Currently unavailable
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={
                    isOutOfStock(selectedTreat) || !selectedTreat.isActive
                  }
                  onClick={() => {
                    handleAddToCart(selectedTreat);
                    setSelectedTreat(null);
                  }}
                  className={`rounded-full px-7 py-3 text-sm font-semibold transition ${
                    isOutOfStock(selectedTreat) || !selectedTreat.isActive
                      ? "cursor-not-allowed bg-slate-200 text-slate-500"
                      : "bg-[#021C73] text-white hover:bg-[#1765D1]"
                  }`}
                >
                  {isOutOfStock(selectedTreat)
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Treats;
