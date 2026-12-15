import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { treats } from "../../data/treats";
import type { Treat } from "../../types";

const Treats = () => {
  const [selectedTreat, setSelectedTreat] = useState<Treat | null>(null);

  // Display a maximum of 5 popular treats
  const popularTreats = treats.slice(0, 5);

  const formatPrice = (price: number): string =>
    `₦${price.toLocaleString("en-NG")}`;

  return (
    <>
      <section
        id="treats"
        className="bg-white px-5 py-10 md:px-8 lg:px-10 lg:py-15"
      >
        <div className="mx-auto max-w-7xl">
          {/* Section Heading */}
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

          {/* Treat Cards */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {popularTreats.map((treat) => (
              <article
                key={treat.id}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${treat.name}`}
                onClick={() => setSelectedTreat(treat)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedTreat(treat);
                  }
                }}
                className="group cursor-pointer overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-blue-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#1765D1]"
              >
                {/* Product Image */}
                <div className="h-36 overflow-hidden sm:h-44">
                  <img
                    src={treat.image}
                    alt={treat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Product Details */}
                <div className="p-3 sm:p-4">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#1765D1]">
                    {treat.subcategory ?? treat.category}
                  </span>

                  <h3 className="mt-1 line-clamp-1 text-sm font-bold text-[#021C73]">
                    {treat.name}
                  </h3>

                  <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-4 text-slate-500">
                    {treat.description}
                  </p>

                  {/* Price */}
                  <div className="mt-3">
                    <span className="text-sm font-bold text-[#021C73]">
                      {formatPrice(treat.price)}
                    </span>
                  </div>

                  {/* Add to Cart */}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      alert(`${treat.name} selected!`);
                    }}
                    className="mt-3 w-full rounded-full bg-[#021C73] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1765D1] sm:text-sm"
                  >
                    Add to Cart
                  </button>

                  <p className="mt-2 text-center text-[10px] text-slate-400">
                    Click to view details
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Treat Details Modal */}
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
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedTreat(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#021C73] shadow-md transition hover:bg-blue-50"
            >
              <X size={21} />
            </button>

            {/* Product Image */}
            <div className="h-64 overflow-hidden bg-[#EFF5FF] sm:h-80">
              <img
                src={selectedTreat.image}
                alt={selectedTreat.name}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Full Product Details */}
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
                </div>

                <button
                  type="button"
                  onClick={() => alert(`${selectedTreat.name} selected!`)}
                  className="rounded-full bg-[#021C73] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
                >
                  Add to Cart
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
