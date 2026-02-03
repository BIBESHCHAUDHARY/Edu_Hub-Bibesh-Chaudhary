import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InstituteRevenuePage() {
  const [data, setData] = useState<{ totalRevenue: number; payments: unknown[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/payment/institute/revenue").then((r) => setData(r.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!data) return <div className="p-4">Could not load.</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Revenue</h1>
      <Card>
        <CardHeader className="text-sm">Total Revenue</CardHeader>
        <CardContent className="text-2xl font-bold">NPR {Number(data.totalRevenue).toFixed(2)}</CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">{Array.isArray(data.payments) ? data.payments.length : 0} transactions</p>
    </div>
  );
}
