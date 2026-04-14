import { useAppSelector } from "@/redux/hooks";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { useNotificationContext } from "@/context/notification-context";

export default function DashboardHeader() {
  const userType = useAppSelector((state) => state.authentication.role);
  const { unreadCount } = useNotificationContext();

  const label =
    userType === "admin" || userType === "ADMIN"
      ? "Admin"
      : userType === "INSTITUTE"
      ? "Institute"
      : userType === "INSTRUCTOR"
      ? "Instructor"
      : "Student";

  return (
    <header className="flex h-16 items-center justify-between border-b border-border/60 bg-card/80 backdrop-blur-sm px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-1 rounded-md hover:bg-accent" />
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {label} Dashboard
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {userType === "STUDENT" && (
          <Link
            to="/dashboard/student/notifications"
            className="relative inline-flex items-center justify-center rounded-full p-2 hover:bg-accent transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-[10px] font-semibold text-white flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
        )}
      </div>
    </header>
  );
}
