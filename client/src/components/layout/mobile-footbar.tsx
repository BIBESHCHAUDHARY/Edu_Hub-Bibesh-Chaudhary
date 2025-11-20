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
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-white md:hidden border-t-2 border-primary">
        <div className="flex justify-around px-4 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() => handleClick(item.path)}
                className={cn(
                  "flex flex-col items-center justify-center text-xs font-medium flex-1 transition-all duration-200 cursor-pointer ",
                  isActive
                    ? "text-primary font-semibold scale-105"
                    : "text-primary "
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
