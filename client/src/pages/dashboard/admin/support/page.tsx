import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<Array<{ id: number; subject: string; message: string; status: string; full_name: string; email: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/support/admin/all").then((res) => setTickets(res.data.tickets || [])).catch(() => setTickets([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Support Tickets</h1>
      {loading ? <p>Loading...</p> : tickets.length === 0 ? <p className="text-muted-foreground">No tickets yet.</p> : (
        tickets.map((t) => (
          <Card key={t.id}>
            <CardHeader className="font-semibold">{t.subject}</CardHeader>
            <CardContent>
              <p className="text-sm">{t.full_name} — {t.email}</p>
              <p className="text-sm text-muted-foreground mt-2">{t.message}</p>
              <p className="text-xs mt-2">{t.status} — {new Date(t.created_at).toLocaleString()}</p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
