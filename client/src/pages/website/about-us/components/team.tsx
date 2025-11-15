import { Card } from "@/components/ui/card";
import { Linkedin, Twitter } from "lucide-react";

export default function Team() {
  const teamMembers = [
    {
      name: "Sujita Shrestha",
      role: "Founder & CEO",
      bio: "EdTech visionary with 12+ years of experience in digital learning innovation.",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
    },
    {
      name: "Rabin Khadka",
      role: "CTO & Co-Founder",
      bio: "Full-stack engineer specializing in scalable and secure cloud platforms.",
      image: "https://randomuser.me/api/portraits/men/36.jpg",
    },
    {
      name: "Prabina Adhikari",
      role: "Head of Product",
      bio: "Product strategist dedicated to building intuitive and impactful user experiences.",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
    },
    {
      name: "Kiran Thapa",
      role: "VP of Growth",
      bio: "Growth specialist with extensive experience in market expansion and partnerships.",
      image: "https://randomuser.me/api/portraits/men/75.jpg",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-balance">
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              Meet Our Team
            </span>
          </h2>
          <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
            Talented individuals dedicated to transforming education
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {teamMembers.map((member, index) => (
            <Card
              key={index}
              className="overflow-hidden bg-linear-to-br from-card to-card/50 border border-border/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="space-y-4 ">
                <div className="relative h-48 overflow-hidden bg-linear-to-br from-primary/20 to-secondary/20 group-hover:scale-110 transition-transform duration-300">
                  <img
                    src={member.image || "/placeholder.svg"}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                    {member.name}
                  </h3>
                  <p className="text-sm font-semibold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {member.role}
                  </p>
                  <p className="text-sm text-foreground/60 leading-relaxed">
                    {member.bio}
                  </p>
                  <div className="flex gap-3 pt-4">
                    <a
                      href="#"
                      className="text-primary hover:text-secondary transition-colors"
                    >
                      <Linkedin size={18} />
                    </a>
                    <a
                      href="#"
                      className="text-primary hover:text-secondary transition-colors"
                    >
                      <Twitter size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
