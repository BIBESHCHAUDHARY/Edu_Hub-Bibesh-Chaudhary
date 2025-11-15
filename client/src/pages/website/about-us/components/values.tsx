import { Card } from "@/components/ui/card";
import {
  Sparkles,
  Shield,
  Zap,
  Heart,
  Accessibility,
  TrendingUp,
} from "lucide-react";

export default function Values() {
  const values = [
    {
      icon: Sparkles,
      title: "Excellence",
      description:
        "We strive for the highest standards in everything we do, from product quality to customer service.",
    },
    {
      icon: Shield,
      title: "Integrity",
      description:
        "We operate with transparency, honesty, and accountability in all our business practices.",
    },
    {
      icon: Zap,
      title: "Innovation",
      description:
        "We continuously evolve and embrace new technologies to improve the learning experience.",
    },
    {
      icon: Heart,
      title: "Inclusivity",
      description:
        "We believe education should be accessible to everyone, regardless of background or geography.",
    },
    {
      icon: Accessibility,
      title: "Accessibility",
      description:
        "We ensure our platform is usable by everyone, with a focus on diverse learning needs.",
    },
    {
      icon: TrendingUp,
      title: "Growth",
      description:
        "We foster continuous learning and development for our team, partners, and community.",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Our Core Values
            </span>
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
            Principles that guide our decisions and actions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Card
                key={index}
                className="p-8 bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105 animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-primary/20 to-secondary/20 rounded-lg group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>

                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {value.title}
                  </h3>
                  <p className="text-foreground/60 leading-relaxed">
                    {value.description}
                  </p>

                  <div className="mt-4 h-1 w-0 bg-linear-to-r from-primary to-secondary rounded-full group-hover:w-12 transition-all duration-300" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
