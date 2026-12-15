import About from "../component/sections/About";
import BookingCTA from "../component/sections/BookingCTA";
import Hero from "../component/sections/Hero";
import Services from "../component/sections/Services";
import Treats from "../component/sections/Treats";

const HomePage = () => {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Treats />
      <BookingCTA />
    </>
  );
};

export default HomePage;
