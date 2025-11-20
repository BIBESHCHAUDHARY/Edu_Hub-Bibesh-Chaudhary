import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare } from "lucide-react";

export default function ContactHero() {
  return (
    <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/15 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />

      <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
          <MessageSquare size={16} className="text-primary" />
          <span className="text-sm text-foreground/70 font-medium">
            Get in Touch
          </span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold leading-tight text-balance">
          We're Here to{" "}
          <span className="bg-linear-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Help You
          </span>
        </h1>

        <p className="text-xl text-foreground/70 leading-relaxed text-balance max-w-2xl mx-auto">
          Have questions about EduHub? Our dedicated support team is ready to
          assist you. Reach out through any channel that's convenient for you.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Button
            size="lg"
            className="gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/30 text-primary-foreground font-semibold transition-all duration-300 transform hover:scale-105"
          >
            Send us a Message <ArrowRight size={20} />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="gap-2 font-semibold bg-transparent border-2 border-primary text-primary hover:bg-primary/5 transition-all duration-300"
          >
            Schedule a Call
          </Button>
        </div>
      </div>
    </section>
  );
}
