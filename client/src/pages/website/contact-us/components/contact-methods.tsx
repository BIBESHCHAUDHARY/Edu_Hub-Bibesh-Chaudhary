import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

const methods = [
  {
    icon: Mail,
    title: "Email",
    description: "Get a response within 24 hours",
    contact: "support@eduhub.com",
    link: "mailto:support@eduhub.com",
  },
  {
    icon: Phone,
    title: "Phone",
    description: "Call our support team",
    contact: "+977 9812340042",
    link: "tel:+9779812340042",
  },
  {
    icon: MessageCircle,
    title: "Live Chat",
    description: "Instant support during business hours",
    contact: "Chat with us (10 AM – 6 PM NPT, Sun–Fri)",
    link: "#",
  },
  {
    icon: MapPin,
    title: "Headquarters",
    description: "Visit our Nepal office",
    contact: "Kathmandu, Nepal",
    link: "#",
  },
];

export default function ContactMethods() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-linear-to-b from-background via-muted/30 to-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Multiple Ways to Connect</h2>
          <p className="text-lg text-foreground/70">
            Choose the communication channel that works best for you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {methods.map((method, index) => {
            const Icon = method.icon;
            return (
              <a
                key={index}
                href={method.link}
                className="group p-8 rounded-2xl bg-white/50 dark:bg-slate-900/30 border border-primary/10 hover:border-primary/30 shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 transform hover:scale-105 hover:-translate-y-2"
              >
                <div className="mb-6 inline-block p-4 rounded-xl bg-linear-to-br from-primary/10 to-secondary/10 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all duration-300">
                  <Icon size={28} className="text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{method.title}</h3>
                <p className="text-sm text-foreground/60 mb-4">
                  {method.description}
                </p>
                <p className="font-semibold text-primary">{method.contact}</p>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
