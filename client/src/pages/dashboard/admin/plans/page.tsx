import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Array<{ id: number; name: string; slug: string; price: number; duration_days: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/subscription/admin/plans").then((r) => setPlans(r.data.plans || [])).catch(() => setPlans([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Subscription Plans</h1>
      {loading ? <p>Loading...</p> : plans.length === 0 ? <p className="text-muted-foreground">No plans.</p> : plans.map((p) => (
        <Card key={p.id}><CardHeader className="font-semibold">{p.name}</CardHeader><CardContent className="text-sm">NPR {p.price} / {p.duration_days} days</CardContent></Card>
      ))}
    </div>
  );
}
