import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppSelector } from "@/redux/hooks";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SubscriptionStatus {
  is_active: boolean;
  plan_name: string | null;
  subscription_ends_at: string | null;
}

interface Props {
  children: ReactNode;
}

const InstituteSubscriptionGuard = ({ children }: Props) => {
  const role = useAppSelector((state) => state.authentication.role);
  const location = useLocation();
  const [status, setStatus] = useState<SubscriptionStatus | null | undefined>(
    undefined
  );
  const [loading, setLoading] = useState(false);

  const isInstituteRoute = location.pathname.startsWith("/dashboard/institute");
  const isDashboardRoot =
    location.pathname === "/dashboard/institute" ||
    location.pathname === "/dashboard/institute/";

  useEffect(() => {
    if (role !== "INSTITUTE" || !isInstituteRoute || isDashboardRoot) {
      setStatus(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .get("/subscription/status")
      .then((res) => setStatus(res.data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [role, isInstituteRoute, isDashboardRoot]);

  if (role !== "INSTITUTE" || !isInstituteRoute || isDashboardRoot) {
    return <>{children}</>;
  }

  if (loading || status === undefined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">
          Checking institute subscription status...
        </p>
      </div>
    );
  }

  if (!status || !status.is_active) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Institute Subscription Required
        </h1>
        <Card className="max-w-2xl border-amber-500/50 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="text-lg">Subscribe first</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Your institute does not have an active subscription. Please
              subscribe from the institute dashboard first and then log in
              again to access all dashboard features.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {status?.plan_name && status?.subscription_ends_at && (
              <p className="text-xs text-muted-foreground">
                Previous plan: {status.plan_name} · expired{" "}
                {new Date(status.subscription_ends_at).toLocaleDateString()}
              </p>
            )}
            <Button asChild>
              <Link to="/dashboard/institute">
                Go to subscription dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

export default InstituteSubscriptionGuard;

