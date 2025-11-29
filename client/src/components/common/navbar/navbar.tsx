import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { navItems } from "@/constants/bar-data";

export default function Navbar() {
  const [isSticky, setIsSticky] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all  border-b border-primary duration-300 ${
        isSticky
          ? "bg-background/80 backdrop-blur-lg border-b border-border/40 shadow-md"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="shrink-0 flex items-center gap-3">
            <div className="w-10 h-10 bg-linear-to-r from-primary to-secondary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-primary-foreground font-bold text-lg">
                E
              </span>
            </div>
            <span className="text-xl font-bold bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent hidden sm:inline">
              EduHub
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {navItems.map((link) => (
              <NavLink
                key={link.label}
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-primary font-semibold"
                      : "text-foreground/70 hover:text-primary"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate("/login")}
              className="cursor-pointer hover:bg-white border hover:border-primary hover:text-primary transition-all duration-200"
            >
              Login
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button className="cursor-pointer border border-primary hover:bg-white hover:text-primary transition-all duration-200">
                  Sign Up
                </Button>
              </PopoverTrigger>

              <PopoverContent
                className="w-40 p-1 border border-primary"
                align="end"
              >
                <div
                  className="cursor-pointer px-2 py-1 rounded-sm hover:bg-primary hover:text-white"
                  onClick={() => navigate("/sign-up/instructor")}
                >
                  Instructor
                </div>

                <div
                  className="cursor-pointer px-2 py-1 rounded-sm hover:bg-primary hover:text-white"
                  onClick={() => navigate("/sign-up/student")}
                >
                  Student
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
    </nav>
  );
}
