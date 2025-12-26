import { Computer } from "lucide-react";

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
import { Link } from "react-router-dom";
import {
  adminSidebar,
  instituteSidebar,
  instructorSidebar,
  userSidebar,
} from "@/constants/bar-data";

export default function DashboardSidebar() {
  const { state } = useSidebar();

  const userType = localStorage.getItem("user_type");

  let sidebarData = [];
  if (userType === "admin") {
    sidebarData = adminSidebar;
  } else if (userType === "INSTITUTE") {
    sidebarData = instituteSidebar;
  } else if (userType === "INSTRUCTOR") {
    sidebarData = instructorSidebar;
  } else {
    sidebarData = userSidebar;
  }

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
            const isActive = item.href;

            return (
              <SidebarMenuItem key={item.name}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={Boolean(isActive)}>
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        {state === "expanded" && (
                          <span className="text-xs">{item.name}</span>
                        )}
                      </Link>
                    </SidebarMenuButton>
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
