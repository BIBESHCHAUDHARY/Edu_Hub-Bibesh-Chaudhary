import { useAppSelector } from "@/redux/hooks";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function DashboardHeader() {
  const userType = useAppSelector((state) => state.authentication.role);

  return (
    <header className="flex h-18 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-1" />
        <h1 className="text-xl font-semibold text-card-foreground capitalize">
          {userType} Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-2"></div>
    </header>
  );
}
