import { useEffect, useState } from "react";
import { ShoppingCart, ChevronDown, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
  ];

  const shopCategories = ["Cakes", "Parfait", "Pastries", "Drinks"];

  const giftSubcategories = [
    "Teddy Bears",
    "Flowers",
    "Jewellery",
    "Bottles",
    "Chocolates & Cookies",
    "Champagnes & Wines",
    "Balloons",
    "Perfumes",
  ];

  const closeMenus = () => {
    setMenuOpen(false);
    setShopOpen(false);
    setGiftOpen(false);
  };

  // Scroll to the section after navigating back to the homepage.
  useEffect(() => {
    if (location.pathname === "/" && location.hash) {
      const sectionId = location.hash.slice(1);

      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.pathname, location.hash]);

  // Navigate to a section on the homepage.
  const goToSection = (sectionId: string) => {
    closeMenus();

    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      return;
    }

    navigate(`/#${sectionId}`);

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const goToCategory = (category: string) => {
    navigate(`/shop?category=${encodeURIComponent(category)}`);
    closeMenus();
  };

  const goToGiftSubcategory = (subcategory: string) => {
    navigate(
      `/shop?category=${encodeURIComponent("Gift Items")}&subcategory=${encodeURIComponent(subcategory)}`,
    );
    closeMenus();
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 md:px-8">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/60 bg-white/75 px-4 py-2 shadow-lg shadow-blue-950/5 backdrop-blur-xl md:px-6 md:py-3">
        {/* Logo */}
        <Link to="/" className="shrink-0" onClick={closeMenus}>
          <img
            src="/images/logo.png"
            alt="Habby Cakes and Surprise"
            className="h-10 w-10 object-contain md:h-14 md:w-14"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 text-sm font-semibold text-[#021C73] md:flex">
          {navLinks.map((link) =>
            link.name === "Home" ? (
              <Link
                key={link.name}
                to="/"
                onClick={closeMenus}
                className="transition-colors hover:text-blue-500"
              >
                {link.name}
              </Link>
            ) : (
              <button
                key={link.name}
                type="button"
                onClick={() => goToSection(link.href.replace("#", ""))}
                className="transition-colors hover:text-blue-500"
              >
                {link.name}
              </button>
            ),
          )}

          {/* Desktop Shop Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShopOpen((prev) => !prev)}
              className="flex items-center gap-1 transition-colors hover:text-blue-500"
            >
              Shop
              <ChevronDown
                size={15}
                className={`transition-transform ${
                  shopOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {shopOpen && (
              <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-4">
                <div
                  className={`rounded-2xl border border-blue-50 bg-white p-2 text-[#021C73] shadow-xl ${
                    giftOpen
                      ? "max-h-[70vh] overflow-y-auto overscroll-contain"
                      : "overflow-visible"
                  }`}
                >
                  {shopCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => goToCategory(category)}
                      className="w-full rounded-xl px-4 py-3 text-left text-sm transition hover:bg-blue-50"
                    >
                      {category}
                    </button>
                  ))}

                  {/* Gift Items */}
                  <button
                    type="button"
                    onClick={() => setGiftOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition hover:bg-blue-50"
                  >
                    Gift Items
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        giftOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Gift Subcategories */}
                  {giftOpen && (
                    <div className="ml-4 flex flex-col border-l-2 border-blue-100 pl-3">
                      <button
                        type="button"
                        onClick={() => goToCategory("Gift Items")}
                        className="rounded-lg px-4 py-2.5 text-left text-sm font-semibold text-[#1765D1] hover:bg-blue-50"
                      >
                        All Gifts
                      </button>

                      {giftSubcategories.map((subcategory) => (
                        <button
                          key={subcategory}
                          type="button"
                          onClick={() => goToGiftSubcategory(subcategory)}
                          className="rounded-lg px-4 py-2.5 text-left text-sm font-medium transition hover:bg-blue-50"
                        >
                          {subcategory}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 md:flex">
          <Link
            to="/shop"
            aria-label="Shopping cart"
            className="text-[#021C73]"
          >
            <ShoppingCart size={22} />
          </Link>

          <Link
            to="/contact"
            className="flex items-center gap-2 rounded-xl bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Contact Us
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-4 md:hidden">
          <Link
            to="/shop"
            aria-label="Shopping cart"
            className="text-[#021C73]"
          >
            <ShoppingCart size={22} />
          </Link>

          <button
            type="button"
            className="p-2 text-[#021C73] focus:outline-none"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="mx-auto mt-3 max-w-7xl rounded-3xl border border-white/60 bg-white/95 p-5 text-[#021C73] shadow-xl backdrop-blur-xl md:hidden">
          <div className="flex max-h-[75vh] flex-col gap-2 overflow-y-auto overscroll-contain text-sm font-semibold">
            {navLinks.map((link) =>
              link.name === "Home" ? (
                <Link
                  key={link.name}
                  to="/"
                  onClick={closeMenus}
                  className="rounded-xl px-4 py-3"
                >
                  {link.name}
                </Link>
              ) : (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => goToSection(link.href.replace("#", ""))}
                  className="rounded-xl px-4 py-3 text-left"
                >
                  {link.name}
                </button>
              ),
            )}

            {/* Mobile Shop Dropdown */}
            <button
              type="button"
              onClick={() => setShopOpen((prev) => !prev)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-left"
            >
              Shop
              <ChevronDown
                size={17}
                className={`transition-transform ${
                  shopOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {shopOpen && (
              <div className="ml-4 flex flex-col border-l-2 border-blue-100 pl-3">
                {shopCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => goToCategory(category)}
                    className="rounded-lg px-4 py-3 text-left text-sm font-medium hover:bg-blue-50"
                  >
                    {category}
                  </button>
                ))}

                {/* Mobile Gift Items */}
                <button
                  type="button"
                  onClick={() => setGiftOpen((prev) => !prev)}
                  className="flex items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium"
                >
                  Gift Items
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${
                      giftOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {giftOpen && (
                  <div className="ml-4 flex flex-col border-l border-blue-100 pl-3">
                    <button
                      type="button"
                      onClick={() => goToCategory("Gift Items")}
                      className="rounded-lg px-4 py-2.5 text-left text-sm font-semibold text-[#1765D1]"
                    >
                      All Gifts
                    </button>

                    {giftSubcategories.map((subcategory) => (
                      <button
                        key={subcategory}
                        type="button"
                        onClick={() => goToGiftSubcategory(subcategory)}
                        className="rounded-lg px-4 py-2.5 text-left text-sm font-medium hover:bg-blue-50"
                      >
                        {subcategory}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <Link
            to="/contact"
            onClick={closeMenus}
            className="mt-4 flex items-center justify-center rounded-xl bg-[#021C73] px-5 py-3.5 text-sm font-semibold text-white"
          >
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
