import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Array<{ id: number; amount: number; student_name: string; course_title: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/payment/admin/all").then((r) => setPayments(r.data.payments || [])).catch(() => setPayments([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">All Payments</h1>
      {loading ? <p>Loading...</p> : payments.length === 0 ? <p className="text-muted-foreground">No payments.</p> : payments.map((p) => (
        <Card key={p.id}><CardContent className="pt-4"><p className="font-medium">{p.student_name}</p><p className="text-sm">{p.course_title} — NPR {p.amount}</p><p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p></CardContent></Card>
      ))}
    </div>
  );
}
