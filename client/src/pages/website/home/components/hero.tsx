import { ArrowRight, Play } from "lucide-react";

import heroImage from "@/assets/hero-image.png";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/15 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-4">
            <h1 className="text-5xl sm:text-6xl font-bold leading-tight text-balance">
              Empowering Education Through{" "}
              <span className="bg-linear-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                Technology
              </span>
            </h1>

            <p className="text-xl text-foreground/70 leading-relaxed text-balance max-w-md">
              A multi-tenant LMS platform where institutes, instructors, and
              students connect, learn, and grow together.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/30 text-primary-foreground font-semibold transition-all duration-300 transform hover:scale-105"
              >
                Get Started for Free <ArrowRight size={20} />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 font-semibold bg-transparent border-2 border-primary text-primary hover:bg-primary/5 transition-all duration-300 transform hover:scale-105"
              >
                <Play size={20} /> Watch Demo
              </Button>
            </div>
          </div>

          <div className="relative h-96 sm:h-full animate-in fade-in slide-in-from-right-4">
            <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-accent/10 to-secondary/20 rounded-2xl" />
            <img src={heroImage} alt="Learning" />
            {/* <svg
              className="w-full h-full"
              viewBox="0 0 400 400"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                width="400"
                height="400"
                rx="24"
                fill="url(#paint0_linear)"
                opacity="0.1"
              />
              <circle
                cx="100"
                cy="100"
                r="60"
                fill="url(#paint1_linear)"
                opacity="0.3"
              />
              <circle
                cx="300"
                cy="150"
                r="80"
                fill="url(#paint2_linear)"
                opacity="0.2"
              />
              <circle
                cx="150"
                cy="300"
                r="70"
                fill="url(#paint3_linear)"
                opacity="0.25"
              />
              <defs>
                <linearGradient
                  id="paint0_linear"
                  x1="0"
                  y1="0"
                  x2="400"
                  y2="400"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="var(--primary)" stopOpacity="0.5" />
                  <stop
                    offset="1"
                    stopColor="var(--accent)"
                    stopOpacity="0.5"
                  />
                </linearGradient>
                <linearGradient
                  id="paint1_linear"
                  x1="0"
                  y1="0"
                  x2="120"
                  y2="120"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="var(--primary)" />
                  <stop offset="1" stopColor="var(--secondary)" />
                </linearGradient>
                <linearGradient
                  id="paint2_linear"
                  x1="0"
                  y1="0"
                  x2="160"
                  y2="160"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="var(--secondary)" />
                  <stop offset="1" stopColor="var(--accent)" />
                </linearGradient>
                <linearGradient
                  id="paint3_linear"
                  x1="0"
                  y1="0"
                  x2="140"
                  y2="140"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="var(--accent)" />
                  <stop offset="1" stopColor="var(--primary)" />
                </linearGradient>
              </defs>
            </svg> */}
          </div>
        </div>
      </div>
    </section>
  );
}
