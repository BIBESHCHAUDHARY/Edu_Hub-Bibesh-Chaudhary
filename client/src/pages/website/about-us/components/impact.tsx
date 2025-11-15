import { Card } from "@/components/ui/card";

export default function Impact() {
  const stats = [
    {
      number: "1M+",
      label: "Active Learners",
      description: "Students learning and growing on our platform",
    },
    {
      number: "500+",
      label: "Institutes",
      description: "Educational institutions using EduHub",
    },
    {
      number: "10K+",
      label: "Instructors",
      description: "Expert educators sharing knowledge",
    },
    {
      number: "45+",
      label: "Countries",
      description: "Global reach and expanding",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              By The Numbers
            </span>
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
            Our impact and scale
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className="p-8 text-center bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="space-y-2">
                <h3 className="text-5xl sm:text-6xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  {stat.number}
                </h3>
                <p className="text-lg font-semibold text-foreground">
                  {stat.label}
                </p>
                <p className="text-foreground/60 text-sm">{stat.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
