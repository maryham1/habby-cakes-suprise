import { Gift } from "lucide-react";
import { Link } from "react-router-dom";

const BookingCTA = () => {
  return (
    <section className="px-4 pb-8 sm:px-5 md:px-8">
      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-[#021C73] px-5 py-8 text-white sm:px-8 sm:py-10 md:flex-row md:gap-8 md:px-12 lg:py-12">
        {/* Decorative Circle */}
        <div className="pointer-events-none absolute -left-10 -top-16 h-48 w-48 rounded-full border-[25px] border-white/10" />

        {/* Content */}
        <div className="relative flex w-full items-center gap-4">
          <Gift
            size={38}
            strokeWidth={1.4}
            className="shrink-0 sm:h-11 sm:w-11"
          />

          <div>
            <h2 className="font-serif text-xl font-bold sm:text-2xl md:text-3xl">
              Have an Event or a Surprise in Mind?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Let's bring your ideas to life! Book us for your next event or
              surprise delivery.
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <Link
          to="/contact"
          className="relative flex w-full shrink-0 items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#021C73] transition hover:bg-[#EFF5FF] sm:w-auto"
        >
          Book a Consultation
        </Link>
      </div>
    </section>
  );
};

export default BookingCTA;
