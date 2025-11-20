import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      setSubmitted(false);
    }, 3000);
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Send us a Message</h2>
          <p className="text-lg text-foreground/70">
            Fill out the form below and we'll get back to you as soon as
            possible
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-linear-to-br from-primary/5 via-secondary/5 to-accent/5 border border-primary/10 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-3 text-foreground">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 placeholder-foreground/40"
                  placeholder="Bibesh"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-3 text-foreground">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 placeholder-foreground/40"
                  placeholder="Chaudhary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-3 text-foreground">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 placeholder-foreground/40"
                  placeholder="bibesh@gmail.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-3 text-foreground">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 placeholder-foreground/40"
                  placeholder="+977 9812340042"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Subject
              </label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 text-foreground/70"
              >
                <option value="sales">Sales Inquiry</option>
                <option value="support">Technical Support</option>
                <option value="partnership">Partnership</option>
                <option value="feedback">Feedback</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">
                Message
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-3 rounded-lg border-2 border-primary/10 bg-white/50 dark:bg-slate-900/20 focus:border-primary focus:outline-none transition-all duration-300 placeholder-foreground/40 resize-none"
                placeholder="Tell us more about your inquiry..."
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/30 text-primary-foreground font-semibold transition-all duration-300 transform hover:scale-105"
            >
              {submitted ? "Message Sent!" : "Send Message"} <Send size={20} />
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
