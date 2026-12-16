import { Check } from "lucide-react";

const highlights = [
  "Quality Treats",
  "Thoughtful Surprises",
  "Memorable Events",
];

const About = () => {
  return (
    <section
      id="about"
      className="bg-white scroll-mt-28 px-5 py-10 md:px-8 lg:px-10 lg:py-15"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
        <div className="relative mx-auto w-full max-w-xl">
          {/* Main Image */}
          <div className="relative z-10 overflow-hidden rounded-2xl">
            <img
              src="/images/suprise.jpeg"
              alt="Habby Cakes and Surprise celebrations"
              className="h-[300px] w-full object-cover md:h-[370px]"
            />
          </div>
        </div>

        {/* About Content */}
        <div className="relative z-10">
          <h2 className="font-serif text-3xl font-bold text-[#021C73] md:text-4xl">
            _About Us
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-600 md:text-base">
            At Habby Cakes & Surprise, we turn everyday moments into
            unforgettable celebrations. We are passionate about baking delicious
            treats, curating thoughtful gifts, hosting events and delivering
            surprises that bring smiles to your loved ones.
          </p>

          {/* Highlights */}
          <div className="mt-7 space-y-5">
            {highlights.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#021C73] text-white">
                  <Check size={15} strokeWidth={3} />
                </span>

                <span className="text-sm font-semibold text-[#021C73] md:text-base">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
