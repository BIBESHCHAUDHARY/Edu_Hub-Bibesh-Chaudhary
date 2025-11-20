import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is the typical response time for support inquiries?",
    answer:
      "We usually respond to all support inquiries within 24 hours on business days. For urgent issues, our live chat support is available from 7:45 PM to 4:45 AM NPT.",
  },
  {
    question: "Do you offer phone support?",
    answer:
      "Yes! You can reach our support team at +977-9800112233 during our business hours (10 AM – 6 PM NPT, Sunday–Friday).",
  },
  {
    question: "How can I schedule a demo or consultation?",
    answer:
      "You can schedule a demo using the 'Schedule a Call' button, or email us at support@eduhub.com with your preferred date and time.",
  },
  {
    question: "Do you have training programs for new users?",
    answer:
      "Yes, we provide onboarding and training sessions tailored for educational institutions in Nepal to ensure smooth adoption.",
  },
  {
    question: "What integrations does EduHub support?",
    answer:
      "EduHub integrates with popular LMS systems, attendance tools, payment gateways in Nepal (such as eSewa, Khalti), and communication platforms.",
  },
  {
    question: "How can I report a bug or suggest a feature?",
    answer:
      "Simply email us at feedback@eduhub.com with your bug reports or suggestions. Our product team reviews all feedback regularly.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-foreground/70">
            Can't find what you're looking for? Reach out to our team
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="p-6 rounded-xl bg-white/50 dark:bg-slate-900/30 border border-primary/10 hover:border-primary/30 transition-all duration-300 cursor-pointer"
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold pr-8">{faq.question}</h3>
                <ChevronDown
                  size={24}
                  className={`text-primary shrink-0 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </div>
              {openIndex === index && (
                <p className="text-foreground/70 mt-4 leading-relaxed animate-in fade-in slide-in-from-top-2">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
