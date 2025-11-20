import ContactForm from "./components/contact-form";
import ContactHero from "./components/contact-hero";
import ContactMethods from "./components/contact-methods";
import FAQ from "./components/faq";

function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactMethods />
      <ContactForm />
      <FAQ />
    </>
  );
}

export default ContactPage;
