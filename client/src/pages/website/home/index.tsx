import Hero from "./components/hero";
import Pricing from "./components/pricing";
import Features from "./components/features";
import Analytics from "./components/analytics";
import HowItWorks from "./components/how-it-works";
import Testimonials from "./components/testimonials";

const HomePage = () => {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Analytics />
      <Pricing />
      <Testimonials />
    </>
  );
};

export default HomePage;
