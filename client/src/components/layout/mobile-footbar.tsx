import { cn } from "@/lib/utils";
import { navItems } from "@/constants/bar-data";
import { useNavigate, useLocation } from "react-router-dom";

const MobileFootbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleClick = (path: string) => {
    navigate(path);
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 w-full z-50 md:hidden border-t border-border bg-card/95 backdrop-blur-sm shadow-[0_-2px_10px_-4px_rgba(0,0,0,0.06)]">
        <div className="flex justify-around px-2 py-2.5">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() => handleClick(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 text-xs font-medium flex-1 py-1 transition-colors cursor-pointer rounded-lg min-w-0",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon
                  className={cn("h-6 w-6 mb-1", isActive && "stroke-[2.5]")}
                />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileFootbar;
