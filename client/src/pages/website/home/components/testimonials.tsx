import { useState } from "react";
import { Star } from "lucide-react";

export default function Testimonials() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      name: "Dr. Saroj Jha",
      role: "Dean, Springfield University",
      text: "EduHub transformed how we deliver education. The platform is intuitive and our students love it.",
      avatar: "SJ",
    },
    {
      name: "Makkar Chauhan",
      role: "Online Instructor",
      text: "I've tripled my student reach since moving to EduHub. The analytics help me improve every course.",
      avatar: "MC",
    },
    {
      name: "Enesh Wosti",
      role: "Graduate Student",
      text: "Learning has never been this convenient. I can access all my courses from anywhere, anytime.",
      avatar: "EW",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Loved by Educators Worldwide
          </h2>
          <p className="text-xl text-gray-600">
            See what our community has to say
          </p>
        </div>
        <div className="relative">
          <div className="bg-linear-to-br from-blue-50 to-violet-50 rounded-2xl p-12 shadow-xl">
            <div className="flex gap-2 mb-6 justify-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-6 h-6 fill-yellow-400 text-yellow-400"
                />
              ))}
            </div>
            <p className="text-2xl text-gray-700 text-center mb-8 leading-relaxed italic">
              "{testimonials[activeTestimonial].text}"
            </p>
            <div className="flex items-center justify-center gap-4">
              <div className="w-14 h-14 bg-linear-to-br from-blue-600 to-violet-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {testimonials[activeTestimonial].avatar}
              </div>
              <div>
                <div className="font-bold text-gray-900">
                  {testimonials[activeTestimonial].name}
                </div>
                <div className="text-gray-600">
                  {testimonials[activeTestimonial].role}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                className={`w-3 h-3 rounded-full transition-all ${
                  idx === activeTestimonial ? "bg-blue-600 w-8" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
