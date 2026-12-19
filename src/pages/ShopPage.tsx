
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, ChevronDown } from "lucide-react";

import { getShopTreats } from "../services/shop.service";
import { useCart } from "../context/CartContext";
import type { Treat } from "../types/treat";

const categories = [
  "All",
  "Cakes",
  "Parfait",
  "Pastries",
  "Drinks",
  "Gift Items",
] as const;

type CategoryFilter = (typeof categories)[number];

const giftSubcategories = [
  "Teddy Bears",
  "Flowers",
  "Jewellery",
  "Bottles",
  "Chocolates & Cookies",
  "Champagnes & Wines",
  "Balloons",
  "Perfumes",
] as const;

type GiftSubcategoryFilter = (typeof giftSubcategories)[number] | "All";

const ShopPage = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [activeGiftSubcategory, setActiveGiftSubcategory] =
    useState<GiftSubcategoryFilter>("All");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTreat, setSelectedTreat] = useState<Treat | null>(null);
  const [cartMessage, setCartMessage] = useState("");

  const { addToCart } = useCart();

  const treatsQuery = useQuery({
    queryKey: ["shop-treats", searchQuery, activeCategory],
    queryFn: () =>
      getShopTreats({
        page: 1,
        limit: 50,
        search: searchQuery.trim() || undefined,
        category: activeCategory,
      }),
  });

  const treats = treatsQuery.data?.data ?? [];

  const filteredTreats = useMemo(() => {
    return treats.filter((treat) => {
      const matchesSubcategory =
        activeCategory !== "Gift Items" ||
        activeGiftSubcategory === "All" ||
        treat.subcategory === activeGiftSubcategory;

      // Keep active products visible even when stock is zero.
      return matchesSubcategory && treat.isActive;
    });
  }, [treats, activeCategory, activeGiftSubcategory]);

  const handleCategoryChange = (category: CategoryFilter) => {
    setActiveCategory(category);
    setActiveGiftSubcategory("All");
  };

  const formatPrice = (price: number) => `₦${price.toLocaleString("en-NG")}`;

  const handleAddToCart = (treat: Treat) => {
    if (!treat.isActive || treat.stock < 1) return;

    addToCart(treat);
    setCartMessage(`${treat.name} added to your cart.`);

    window.setTimeout(() => setCartMessage(""), 2500);
  };

  const isOutOfStock = (treat: Treat) => treat.stock <= 0;

  return (
    <>
      <section className="min-h-screen bg-[#F8FAFF] px-5 pb-20 pt-32 md:pt-36">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#DCEAFF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#1765D1]">
              Habby Cakes & Surprise
            </span>

            <h1 className="mt-5 font-serif text-3xl font-bold text-[#021C73] md:text-5xl">
              Discover Our Goodies
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
              From delicious cakes and tasty pastries to refreshing drinks and
              thoughtful gifts, find something special for every occasion.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-xl">
            <div className="flex items-center gap-3 rounded-full border border-blue-100 bg-white px-5 py-3.5 shadow-sm transition focus-within:border-[#1765D1] focus-within:ring-2 focus-within:ring-blue-100">
              <Search size={20} className="shrink-0 text-[#1765D1]" />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search cakes, gifts, pastries..."
                className="w-full bg-transparent text-sm text-[#021C73] outline-none placeholder:text-slate-400"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-[#021C73]"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-300 md:px-6 md:text-sm ${
                  activeCategory === category
                    ? "bg-[#021C73] text-white shadow-lg shadow-blue-950/20"
                    : "border border-blue-100 bg-white text-[#021C73] hover:border-[#1765D1] hover:bg-blue-50"
                }`}
              >
                {category === "All" ? "All Treats & Gifts" : category}
              </button>
            ))}
          </div>

          {activeCategory === "Gift Items" && (
            <div className="mt-6 rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-center gap-2 text-sm font-bold text-[#021C73]">
                Explore Gift Types
                <ChevronDown size={16} className="text-[#1765D1]" />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveGiftSubcategory("All")}
                  className={`min-h-10 rounded-xl px-3 py-2.5 text-xs font-semibold sm:rounded-full sm:px-4 ${
                    activeGiftSubcategory === "All"
                      ? "bg-[#1765D1] text-white"
                      : "bg-blue-50 text-[#021C73] hover:bg-blue-100"
                  }`}
                >
                  All Gifts
                </button>

                {giftSubcategories.map((subcategory) => (
                  <button
                    key={subcategory}
                    type="button"
                    onClick={() => setActiveGiftSubcategory(subcategory)}
                    className={`min-h-10 rounded-xl px-3 py-2.5 text-xs font-semibold sm:rounded-full sm:px-4 ${
                      activeGiftSubcategory === subcategory
                        ? "bg-[#1765D1] text-white"
                        : "bg-blue-50 text-[#021C73] hover:bg-blue-100"
                    }`}
                  >
                    {subcategory}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#021C73] md:text-2xl">
              {activeCategory === "All"
                ? "All Treats & Gifts"
                : activeCategory === "Gift Items"
                  ? activeGiftSubcategory === "All"
                    ? "Our Special Gifts"
                    : activeGiftSubcategory
                  : activeCategory}
            </h2>
          </div>

          {cartMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
            >
              {cartMessage}
            </div>
          )}

          {treatsQuery.isLoading ? (
            <div className="py-24 text-center text-sm text-slate-500">
              Loading our goodies...
            </div>
          ) : treatsQuery.isError ? (
            <div className="py-20 text-center">
              <h3 className="font-serif text-xl font-bold text-[#021C73]">
                Unable to load our goodies
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => treatsQuery.refetch()}
                className="mt-5 rounded-full bg-[#021C73] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1765D1]"
              >
                Try Again
              </button>
            </div>
          ) : filteredTreats.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredTreats.map((treat) => (
                <article
                  key={treat.id}
                  className="group overflow-hidden rounded-2xl border border-blue-50 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTreat(treat)}
                    className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-[#1765D1]"
                  >
                    <div className="relative h-40 overflow-hidden bg-[#EFF5FF] sm:h-52">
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

                      <h3 className="mt-1 line-clamp-1 text-sm font-bold text-[#021C73] sm:text-base">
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
                      {isOutOfStock(treat) ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <Search size={28} />
              </div>

              <h3 className="mt-5 font-serif text-xl font-bold text-[#021C73]">
                Nothing Here Just Yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                We couldn't find anything matching your selection.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                  setActiveGiftSubcategory("All");
                }}
                className="mt-5 rounded-full bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1]"
              >
                Explore All Treats
              </button>
            </div>
          )}
        </div>
      </section>

      {selectedTreat && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTreat(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-treat-modal-title"
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedTreat(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#021C73] shadow-md hover:bg-blue-50"
            >
              <X size={21} />
            </button>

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

            <div className="p-6 sm:p-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#1765D1]">
                {selectedTreat.subcategory ?? selectedTreat.category}
              </span>

              <h2
                id="shop-treat-modal-title"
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
                  {isOutOfStock(selectedTreat) ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShopPage;
