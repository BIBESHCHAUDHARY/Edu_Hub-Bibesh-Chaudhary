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
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isSticky
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          <div className="shrink-0 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md">
              <span className="text-sm font-bold">E</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground hidden sm:inline">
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
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => navigate("/login")}
              className="cursor-pointer text-foreground hover:bg-accent"
            >
              Log in
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button className="cursor-pointer shadow-sm">Sign up</Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-44 p-1.5 rounded-lg shadow-lg"
                align="end"
              >
                <button
                  type="button"
                  className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent"
                  onClick={() => navigate("/sign-up/instructor")}
                >
                  As Instructor
                </button>
                <button
                  type="button"
                  className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent"
                  onClick={() => navigate("/sign-up/student")}
                >
                  As Student
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
    </nav>
  );
}
