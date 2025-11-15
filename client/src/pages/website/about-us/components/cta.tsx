import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CTA() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-linear-to-r from-primary/10 via-accent/10 to-secondary/10">
      <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in">
        <div className="space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            Ready to Join Our{" "}
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Mission?
            </span>
          </h2>
          <p className="text-xl text-foreground/70 leading-relaxed max-w-2xl mx-auto">
            Whether you're an institute, instructor, or student, EduHub is here
            to help you succeed. Start your journey with us today.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Button
            size="lg"
            className="gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/30 text-primary-foreground font-semibold transition-all duration-300 transform hover:scale-105"
          >
            Get Started Now <ArrowRight size={20} />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="gap-2 font-semibold bg-transparent border-2 border-primary text-primary hover:bg-primary/5 transition-all duration-300"
          >
            Contact Sales
          </Button>
        </div>
      </div>
    </section>
  );
}
