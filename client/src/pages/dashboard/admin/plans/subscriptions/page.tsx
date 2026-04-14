import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  institute_id: number;
  institute_name: string;
  institute_is_active: boolean;
  subscription_plan_id: number | null;
  subscription_ends_at: string | null;
  plan_name: string | null;
  plan_slug: string | null;
  plan_price: number | null;
  duration_days: number | null;
  subscription_is_active: boolean;
};

export default function AdminInstituteSubscriptionsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/subscription/admin/institutes")
      .then((res) => setRows(res.data.subscriptions || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Institute Subscriptions
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          See which institutes have which subscription plan and expiry status.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading subscriptions...
          </p>
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No institutes found.
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base">
              Institutes and subscription status
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-2 text-left font-medium">Institute</th>
                  <th className="px-4 py-2 text-left font-medium">Plan</th>
                  <th className="px-4 py-2 text-left font-medium">
                    Ends at
                  </th>
                  <th className="px-4 py-2 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.institute_id} className="border-b last:border-0">
                    <td className="px-4 py-2">
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {r.institute_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ID: {r.institute_id}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      {r.plan_name ? (
                        <>
                          <span className="font-medium">{r.plan_name}</span>
                          {r.plan_price != null && (
                            <span className="block text-xs text-muted-foreground">
                              NPR {r.plan_price.toLocaleString()} ·{" "}
                              {r.duration_days} days
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No plan
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">
                      {r.subscription_ends_at
                        ? new Date(r.subscription_ends_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant={r.subscription_is_active ? "default" : "outline"}
                        >
                          {r.subscription_is_active ? "Active" : "Inactive"}
                        </Badge>
                        {!r.institute_is_active && (
                          <span className="text-[11px] text-muted-foreground">
                            Institute deactivated
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

