import { Check } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Pricing() {
  const plans = [
    {
      name: "Free Trial",
      price: "Rs. 0",
      period: "for 14 days",
      description: "Perfect for exploring EduHub",
      features: [
        "Up to 50 students",
        "5 courses",
        "Basic analytics",
        "Email support",
        "Institute branding",
      ],
      cta: "Start Free Trial",
      popular: false,
    },
    {
      name: "Standard",
      price: "Rs. 299",
      period: "per month",
      description: "For growing institutes",
      features: [
        "Unlimited students",
        "Unlimited courses",
        "Advanced analytics",
        "Priority support",
        "Custom domain",
        "Course certificates",
        "Instructor management",
      ],
      cta: "Start Now",
      popular: true,
    },
    {
      name: "Premium",
      price: "Rs. 799",
      period: "per month",
      description: "Enterprise-grade platform",
      features: [
        "Everything in Standard",
        "Dedicated account manager",
        "API access",
        "Custom integrations",
        "Advanced security",
        "SLA guarantee",
        "White-label options",
      ],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto text-balance">
            Choose the perfect plan for your institute
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative p-8 transition-all duration-300 transform ${
                plan.popular
                  ? "bg-linear-to-br from-primary/10 to-secondary/10 border-primary/50 shadow-2xl shadow-primary/30 md:scale-105"
                  : "bg-linear-to-br border border-primary/50 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:scale-105"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-linear-to-r from-primary to-secondary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold shadow-lg shadow-primary/30">
                    Most Popular
                  </div>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-foreground/60 mt-1">
                    {plan.description}
                  </p>
                </div>

                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                      {plan.price}
                    </span>
                    <span className="text-foreground/60">{plan.period}</span>
                  </div>
                </div>

                <Button
                  className={`w-full font-semibold transition-all duration-300 transform hover:scale-105 Rs. ${
                    plan.popular
                      ? "bg-linear-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 text-white"
                      : "border-2 border-primary text-white hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  {plan.cta}
                </Button>

                <div className="space-y-4 border-t border-border pt-6">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-primary" />
                      <span className="text-foreground/70">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
