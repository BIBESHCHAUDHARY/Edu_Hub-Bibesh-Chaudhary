import { useMemo } from "react";
import { LogOut } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearAuthentication } from "@/redux/slice/authentication-slice";
import { clearSocket } from "@/lib/socket";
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
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const userType = useAppSelector((state) => state.authentication.role);

  const handleLogout = () => {
    clearSocket();
    dispatch(clearAuthentication());
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const sidebarData = useMemo(() => {
    switch (userType) {
      case "admin":
      case "ADMIN":
        return adminSidebar;
      case "INSTITUTE":
        return instituteSidebar;
      case "INSTRUCTOR":
        return instructorSidebar;
      case "STUDENT":
        return userSidebar;
      default:
        return userSidebar;
    }
  }, [userType]);

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border h-16 justify-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-sm font-bold">E</span>
          </div>
          {state === "expanded" && (
            <span className="text-lg font-bold tracking-tight text-sidebar-foreground">
              EduHub
            </span>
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
        <SidebarMenu>
          <SidebarMenuItem>
            <Tooltip>
              <TooltipTrigger asChild>
                <SidebarMenuButton
                  onClick={handleLogout}
                  className="cursor-pointer text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  {state === "expanded" && (
                    <span className="text-xs font-medium">Logout</span>
                  )}
                </SidebarMenuButton>
              </TooltipTrigger>
              {state === "collapsed" && (
                <TooltipContent side="right">Logout</TooltipContent>
              )}
            </Tooltip>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
