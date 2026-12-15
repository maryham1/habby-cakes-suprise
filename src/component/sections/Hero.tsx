import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

const slides = [
  {
    image: "/images/cakes.jpeg",
    alt: "Beautiful celebration cakes",
  },
  {
    image: "/images/pastries.jpeg",
    alt: "Freshly baked pastries",
  },
  {
    image: "/images/moneybouquet-cake.jpeg",
    alt: "Beautifully arranged money bouquet",
  },
  {
    image: "/images/teady-bear.jpeg",
    alt: "Thoughtfully arranged surprise gifts",
  },
  {
    image: "/images/parfait.jpeg",
    alt: "Delicious parfait",
  },
];

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  // Automatically change images every 5 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  // Preload the next image
  useEffect(() => {
    const nextIndex = (currentSlide + 1) % slides.length;
    const nextImage = new Image();

    nextImage.src = slides[nextIndex].image;
  }, [currentSlide]);

  return (
    <section
      id="home"
      className="relative flex min-h-[550px] w-full items-center overflow-hidden bg-[#021C73] px-5 py-20 md:min-h-[680px] md:justify-center"
    >
      {/* Background Image */}
      <img
        key={slides[currentSlide].image}
        src={slides[currentSlide].image}
        alt={slides[currentSlide].alt}
        fetchPriority="high"
        loading="eager"
        decoding="async"
        className="hero-image absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Blue Overlay */}
      <div className="absolute inset-0 bg-[#021C73]/50" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto w-full text-left text-white md:max-w-3xl md:text-center">
        <span className="inline-block text-xs font-semibold tracking-wide text-white md:text-sm">
          Cakes · Pastries · Drinks · Gifts · Events
        </span>

        <h1 className="mt-4 w-full font-serif text-2xl font-bold leading-tight md:mx-auto md:max-w-3xl md:text-5xl lg:text-6xl">
          Cakes, Surprises & Memorable Experiences
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50 md:mx-auto md:text-base lg:text-lg">
          From delicious cakes and tasty pastries to thoughtful gift items,
          event hosting and surprise deliveries, we help you celebrate life's
          special moments.
        </p>

        {/* Buttons */}
        <div className="mt-6 flex flex-row gap-3 md:justify-center md:gap-4">
          <Link
            to="/shop"
            className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#021C73] transition hover:bg-blue-100 md:px-7 md:py-3.5 md:text-sm"
          >
            Order a Treat
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/contact"
            className="flex items-center gap-2 rounded-full border border-white px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#021C73] md:px-7 md:py-3.5 md:text-sm"
          >
            <CalendarDays size={16} />
            Book an Event
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
