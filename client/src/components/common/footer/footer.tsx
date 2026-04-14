import { Linkedin, Twitter, Youtube, Mail } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: "Features", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Security", href: "#" },
      { label: "Roadmap", href: "#" },
    ],
    Company: [
      { label: "About Us", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
    ],
    Resources: [
      { label: "Documentation", href: "#" },
      { label: "Help Center", href: "#" },
      { label: "API Reference", href: "#" },
      { label: "Community", href: "#" },
    ],
    Contact: [
      { label: "Support", href: "mailto:support@eduhub.com" },
      { label: "Sales", href: "mailto:sales@eduhub.com" },
      { label: "Partnerships", href: "#" },
      { label: "Contact Us", href: "#" },
    ],
  };

  return (
    <footer className="bg-neutral-900 text-neutral-100 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-12">
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg">
                <span className="text-sm font-bold">E</span>
              </div>
              <span className="text-xl font-bold tracking-tight">EduHub</span>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-xs">
              Empowering education through technology. Connect institutes,
              instructors, and students on one platform.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="rounded-md p-2 text-neutral-500 transition-colors hover:text-white hover:bg-white/10"
                aria-label="LinkedIn"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="#"
                className="rounded-md p-2 text-neutral-500 transition-colors hover:text-white hover:bg-white/10"
                aria-label="Twitter"
              >
                <Twitter size={20} />
              </a>
              <a
                href="#"
                className="rounded-md p-2 text-neutral-500 transition-colors hover:text-white hover:bg-white/10"
                aria-label="YouTube"
              >
                <Youtube size={20} />
              </a>
              <a
                href="#"
                className="rounded-md p-2 text-neutral-500 transition-colors hover:text-white hover:bg-white/10"
                aria-label="Email"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="space-y-4">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-sm">
              © {currentYear} EduHub. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-neutral-500">
              <a href="#" className="transition-colors hover:text-white">
                Privacy Policy
              </a>
              <a href="#" className="transition-colors hover:text-white">
                Terms of Service
              </a>
              <a href="#" className="transition-colors hover:text-white">
                Cookie Settings
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
