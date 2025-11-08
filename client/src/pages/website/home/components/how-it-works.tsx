import { ArrowRight } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Sign Up",
      description:
        "Create your account in minutes with our simple registration process",
    },
    {
      number: "02",
      title: "Join an Institute",
      description:
        "Choose your institute or create a new one for your organization",
    },
    {
      number: "03",
      title: "Create or Enroll",
      description:
        "Instructors create courses, students discover and enroll in them",
    },
    {
      number: "04",
      title: "Learn & Earn",
      description:
        "Complete courses, earn certificates, and track your progress",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-secondary/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            How EduHub Works
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto text-balance">
            Get started in four simple steps
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative group">
              <div className="bg-linear-to-br from-card to-card/50 border border-border/50 rounded-lg p-8 h-full hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 transform hover:scale-105">
                <div className="space-y-4">
                  <div className="text-5xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent group-hover:drop-shadow-lg transition-all">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {step.title}
                  </h3>
                  <p className="text-foreground/60 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>

              {index < 3 && (
                <div className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
                    <ArrowRight size={16} className="text-primary-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
