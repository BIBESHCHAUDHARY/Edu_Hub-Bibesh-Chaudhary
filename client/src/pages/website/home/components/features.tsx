import { BookOpen, Users, BarChart3, Settings } from "lucide-react";

import { Card } from "@/components/ui/card";

export default function Features() {
  const features = [
    {
      icon: BookOpen,
      title: "Discover & Learn Anywhere",
      description:
        "Access courses anytime, anywhere. Learn at your own pace with comprehensive study materials.",
      category: "For Students",
    },
    {
      icon: Users,
      title: "Teach & Grow Your Reach",
      description:
        "Create and manage courses effortlessly. Reach thousands of students worldwide.",
      category: "For Instructors",
    },
    {
      icon: BarChart3,
      title: "Manage Courses & Instructors",
      description:
        "Full control over your institute. Manage curriculum, staff, and student progress.",
      category: "For Institutes",
    },
    {
      icon: Settings,
      title: "Full Platform Control",
      description:
        "Advanced analytics, compliance tools, and customization options for complete platform management.",
      category: "For Admin",
    },
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Powerful Features
            </span>
            <br />
            for Everyone
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto text-balance">
            Designed for students, instructors, institutes, and administrators
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="p-8 bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105"
              >
                <div className="space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-primary/20 to-secondary/20 rounded-lg group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>

                  <div className="inline-block px-3 py-1 bg-muted rounded-full">
                    <span className="text-xs font-semibold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                      {feature.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-foreground/60 leading-relaxed">
                    {feature.description}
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
