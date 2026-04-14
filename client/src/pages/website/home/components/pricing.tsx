import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

interface PlanFromApi {
  id: number;
  name: string;
  slug: string;
  price: number;
  duration_days: number;
  features: string[];
}

const DEFAULT_FEATURES = [
  "Unlimited students",
  "Unlimited courses",
  "Advanced analytics",
  "Priority support",
  "Course certificates",
  "Instructor management",
  "Institute branding",
];

export default function Pricing() {
  const [plans, setPlans] = useState<PlanFromApi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/subscription/plans")
      .then((res) => setPlans(res.data.plans || []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto text-balance">
            Choose the perfect plan for your institute. Create an account to get started.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No plans available at the moment.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link to="/sign-up/institute">Create institute account</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const period = plan.duration_days === 30 ? "per month" : `${plan.duration_days} days`;
              const features = Array.isArray(plan.features) && plan.features.length > 0
                ? plan.features
                : DEFAULT_FEATURES;
              const popular = index === 0 || plan.slug === "monthly";

              return (
                <Card
                  key={plan.id}
                  className={`relative p-8 transition-all duration-300 transform ${
                    popular
                      ? "bg-linear-to-br from-primary/10 to-secondary/10 border-primary/50 shadow-2xl shadow-primary/30 md:scale-105"
                      : "bg-linear-to-br border border-primary/50 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:scale-105"
                  }`}
                >
                  {popular && (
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
                        SaaS subscription for institutes
                      </p>
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                          NPR {Number(plan.price).toLocaleString()}
                        </span>
                        <span className="text-foreground/60">{period}</span>
                      </div>
                    </div>

                    <Button
                      asChild
                      className={`w-full font-semibold transition-all duration-300 transform hover:scale-105 ${
                        popular
                          ? "bg-linear-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 text-white"
                          : "border-2 border-primary text-white hover:text-primary hover:bg-primary/5"
                      }`}
                    >
                      <Link to="/sign-up/institute">Get Started</Link>
                    </Button>

                    <div className="space-y-4 border-t border-border pt-6">
                      {features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <Check className="w-5 h-5 text-primary shrink-0" />
                          <span className="text-foreground/70">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
