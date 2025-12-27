import { useMemo } from "react";
import { Computer } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAppSelector } from "@/redux/hooks";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  adminSidebar,
  instituteSidebar,
  instructorSidebar,
  userSidebar,
} from "@/constants/bar-data";

const DASHBOARD_BASE = "/dashboard";

export default function DashboardSidebar() {
  const { state } = useSidebar();

  const userType = useAppSelector((state) => state.authentication.role);

  const sidebarData = useMemo(() => {
    switch (userType) {
      case "admin":
        return adminSidebar;
      case "INSTITUTE":
        return instituteSidebar;
      case "INSTRUCTOR":
        return instructorSidebar;
      default:
        return userSidebar;
    }
  }, [userType]);

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b h-16 justify-center">
        <div className="flex items-center gap-2">
          <Computer className="h-4 w-4" />
          {state === "expanded" && (
            <span className="text-lg font-bold">Edu_Hub</span>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {sidebarData.map((item) => {
            const to = `${DASHBOARD_BASE}${item.href}`;

            return (
              <SidebarMenuItem key={item.name}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <NavLink to={to} end={false}>
                      {({ isActive }) => (
                        <SidebarMenuButton
                          isActive={isActive}
                          className={`transition-colors cursor-pointer   ${
                            isActive ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          <item.icon
                            className={`h-4 w-4 ${
                              isActive ? "text-primary" : ""
                            }`}
                          />

                          {state === "expanded" && (
                            <span
                              className={`text-xs font-medium ${
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {item.name}
                            </span>
                          )}
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  </TooltipTrigger>

                  {state === "collapsed" && (
                    <TooltipContent side="right">{item.name}</TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
      </SidebarFooter>
    </Sidebar>
  );
}
