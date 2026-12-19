
import { useQuery } from "@tanstack/react-query";

import About from "../component/sections/About";
import BookingCTA from "../component/sections/BookingCTA";
import Hero from "../component/sections/Hero";
import Services from "../component/sections/Services";
import Treats from "../component/sections/Treats";
import { getShopTreats } from "../services/shop.service";

const HomePage = () => {
  const { data } = useQuery({
    queryKey: ["homepage-popular-treats"],
    queryFn: () =>
      getShopTreats({
        page: 1,
        limit: 50,
      }),
  });

  const hasActiveTreats = (data?.data ?? []).some(
    (treat) => treat.isActive
  );

  return (
    <>
      <Hero />
      <About />
      <Services />

      {hasActiveTreats && <Treats />}

      <BookingCTA />
    </>
  );
};

export default HomePage;
