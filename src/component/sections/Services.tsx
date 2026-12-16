interface Service {
  title: string;
  description: string;
  image: string;
}

const services: Service[] = [
  {
    title: "Cakes",
    description:
      "Beautifully crafted custom cakes for birthdays, celebrations and every special occasion.",
    image: "/images/birthday-cake.jpeg",
  },
  {
    title: "Pastries & Snacks",
    description:
      "Delicious pastries and tasty snacks made to satisfy every craving and occasion.",
    image: "/images/pastries.jpeg",
  },
  {
    title: "Food Glamour",
    description:
      "Beautiful food presentation and stylish arrangements for memorable dining experiences.",
    image: "/images/food-glamour.jpeg",
  },
  {
    title: "Event Planning & Decorations",
    description:
      "From thoughtful planning to beautiful decorations, we create and coordinate memorable celebrations tailored to your special occasions.",
    image: "/images/decorations.png",
  },
  {
    title: "Zobo Drinks",
    description:
      "Refreshing and delicious zobo drinks, perfect for everyday enjoyment and special occasions.",
    image: "/images/zobo.png",
  },
  {
    title: "Gift Items",
    description:
      "Thoughtfully selected and beautifully packaged gifts for your loved ones.",
    image: "/images/teady-bear.jpeg",
  },
  {
    title: "Surprise Packages",
    description:
      "Personalized surprise packages and deliveries designed to put smiles on faces.",
    image: "/images/suprise.jpeg",
  },
];

const Services = () => {
  return (
    <section
      id="services"
      className=" bg-[#EFF5FF] scroll-mt-28 px-5 py-10 md:px-8 lg:px-10 lg:py-15"
    >
      <div className="mx-auto max-w-7xl    m">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#1765D1]">
            What We Offer
          </span>

          <h2 className="mt-2 font-serif text-xl font-bold leading-tight text-[#021C73] md:text-3xl lg:text-3xl">
            We Specialize in More Than Just Cakes
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
            From delicious cakes, pastries and snacks to beautiful event
            decorations, refreshing drinks, thoughtful gifts and unforgettable
            surprises, we make every occasion extra special.
          </p>
        </div>

        {/* Services Grid */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.title}
              className="group overflow-hidden rounded-2xl border border-blue-100/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Image */}
              <div className="overflow-hidden">
                <img
                  src={service.image}
                  alt={service.title}
                  loading="lazy"
                  className="h-40 w-full object-cover transition duration-500 group-hover:scale-105 md:h-44"
                />
              </div>

              {/* Content */}
              <div className="flex min-h-[145px] items-center justify-between gap-3 p-4">
                <div>
                  <h3 className="font-bold text-[#021C73]">{service.title}</h3>

                  <p className="mt-2 text-xs leading-5 text-slate-600">
                    {service.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
