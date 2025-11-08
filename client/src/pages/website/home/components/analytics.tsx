import { TrendingUp, Users, BookOpen } from "lucide-react";

import analytics from "@/assets/analytics.png";

export default function Analytics() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl sm:text-5xl font-bold text-balance">
              Comprehensive Analytics & Insights
            </h2>
            <p className="text-lg text-foreground/60 leading-relaxed">
              Gain real-time insights into student performance, course
              engagement, and revenue metrics. Make data-driven decisions to
              grow your platform.
            </p>

            <div className="space-y-4">
              {[
                { icon: Users, label: "Student Engagement", value: "+45%" },
                { icon: BookOpen, label: "Course Completion", value: "92%" },
                { icon: TrendingUp, label: "Revenue Growth", value: "+78%" },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 bg-linear-to-br from-card to-card/50 border border-border/50 rounded-lg hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 transform hover:scale-105"
                  >
                    <div className="w-12 h-12 bg-linear-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground/60">{stat.label}</p>
                      <p className="text-2xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative h-96">
            <img src={analytics} alt="Analytics" className="rounded-xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
