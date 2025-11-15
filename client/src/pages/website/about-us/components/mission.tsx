import { Card } from "@/components/ui/card";
import { Target, Lightbulb, Users } from "lucide-react";

export default function Mission() {
  const pillars = [
    {
      icon: Target,
      title: "Our Mission",
      description:
        "To provide affordable, accessible, and high-quality education to students worldwide by empowering institutes and instructors with cutting-edge technology.",
    },
    {
      icon: Lightbulb,
      title: "Our Vision",
      description:
        "A world where education transcends borders, where every student has access to world-class learning, and where technology enhances human connection.",
    },
    {
      icon: Users,
      title: "Our Purpose",
      description:
        "To create an inclusive ecosystem where education institutions thrive, instructors inspire, and students achieve their full potential.",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Driven by Purpose
            </span>
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
            Our core pillars guide everything we do
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <Card
                key={index}
                className="p-8 bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105"
              >
                <div className="space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-primary/20 to-secondary/20 rounded-lg group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>

                  <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {pillar.title}
                  </h3>
                  <p className="text-foreground/60 leading-relaxed">
                    {pillar.description}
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
