import { Card } from "@/components/ui/card";

export default function Timeline() {
  const milestones = [
    {
      year: "2020",
      title: "The Beginning",
      description:
        "EduHub was founded with a vision to revolutionize online education and create a unified platform for institutes and instructors.",
    },
    {
      year: "2021",
      title: "First 100 Institutes",
      description:
        "Reached 100+ educational institutions on our platform, impacting over 50,000 students across 15 countries.",
    },
    {
      year: "2022",
      title: "Global Expansion",
      description:
        "Expanded to 45+ countries, launched advanced analytics dashboard, and introduced AI-powered personalized learning recommendations.",
    },
    {
      year: "2023",
      title: "1 Million Learners",
      description:
        "Crossed the milestone of 1 million active learners on EduHub with 500+ institutes and 10,000+ instructors.",
    },
    {
      year: "2024",
      title: "Industry Leadership",
      description:
        "Recognized as a leader in EdTech innovation. Launched mobile apps for iOS and Android, reaching 98% uptime with enterprise-grade security.",
    },
    {
      year: "2025",
      title: "The Future",
      description:
        "Building AI-powered adaptive learning, blockchain credentials, and expanding to enterprise solutions for corporate training.",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Our Journey
            </span>
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
            From humble beginnings to global impact
          </p>
        </div>

        <div className="space-y-6">
          {milestones.map((milestone, index) => (
            <div
              key={index}
              className="flex gap-8 animate-in fade-in slide-in-from-left-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-linear-to-r from-primary to-secondary rounded-full flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/30">
                  {index + 1}
                </div>
                {index < milestones.length - 1 && (
                  <div className="w-1 h-20 bg-linear-to-b from-primary to-secondary mt-2 rounded-full" />
                )}
              </div>
              <div className="pb-8 flex-1">
                <Card className="p-6 bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                  <div className="space-y-2">
                    <span className="text-sm font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                      {milestone.year}
                    </span>
                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {milestone.title}
                    </h3>
                    <p className="text-foreground/60 leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
