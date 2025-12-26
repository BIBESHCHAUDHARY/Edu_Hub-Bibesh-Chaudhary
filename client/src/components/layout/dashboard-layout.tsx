import { Outlet } from "react-router-dom";

import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import DashboardHeader from "../common/header/dashboard-header";
import DashboardSidebar from "../common/sidebar/dashboard-sidebar";

const DashboardLayout = () => {
  return (
    <SidebarProvider className="flex h-screen overflow-hidden bg-background custom-scrollbar">
      <DashboardSidebar />
      <SidebarInset className="flex-1 min-w-0 m-0! rounded-none!">
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-4 min-w-0 custom-scrollbar">
            <Outlet />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
