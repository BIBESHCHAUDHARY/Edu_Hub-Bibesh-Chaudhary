import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { toast } from "sonner";

import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import DashboardHeader from "../common/header/dashboard-header";
import DashboardSidebar from "../common/sidebar/dashboard-sidebar";
import { useAppSelector } from "@/redux/hooks";
import { getSocket } from "@/lib/socket";
import {
  NotificationProvider,
  useNotificationContext,
} from "@/context/notification-context";

const DashboardLayoutInner = () => {
  const role = useAppSelector((state) => state.authentication.role);
  const token = useAppSelector((state) => state.authentication.token);
  const { refreshUnreadCount, setUnreadCount } = useNotificationContext();

  useEffect(() => {
    if (role === "STUDENT" && token) {
      // Fetch initial unread count for student
      refreshUnreadCount();
    }
  }, [role, token, refreshUnreadCount]);

  useEffect(() => {
    if (role !== "STUDENT" || !token) return;

    const socket = getSocket(token);
    if (!socket) return;

    const handleCourseEnrolled = (payload: {
      course?: { id: number; title?: string };
    }) => {
      const title = payload.course?.title || "a course";
      toast.success(`You have been enrolled in ${title}.`);
      // Increment unread notification count in real-time
      setUnreadCount((prev) => prev + 1);
    };

    socket.on("course-enrolled", handleCourseEnrolled);

    return () => {
      socket.off("course-enrolled", handleCourseEnrolled);
    };
  }, [role, token, setUnreadCount]);

  return (
    <SidebarProvider className="flex h-screen overflow-hidden bg-muted/30 custom-scrollbar">
      <DashboardSidebar />
      <SidebarInset className="flex-1 min-w-0 m-0! rounded-none!">
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden bg-background">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-6 md:p-8 min-w-0 custom-scrollbar">
            <div className="page-container space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

const DashboardLayout = () => (
  <NotificationProvider>
    <DashboardLayoutInner />
  </NotificationProvider>
);

export default DashboardLayout;
