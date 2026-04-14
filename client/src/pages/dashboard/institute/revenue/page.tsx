import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface PaymentRow {
  id: number;
  payment_amount: number;
  amount: number;
  created_at: string;
  course_title: string | null;
  student_name: string | null;
}

export default function InstituteRevenuePage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/payment/institute/revenue")
      .then((r) => {
        setPayments(r.data.payments || []);
        setTotalEarnings(Number(r.data.totalEarnings ?? 0));
      })
      .catch(() => {
        setPayments([]);
        setTotalEarnings(0);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading earnings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Earnings</h1>
        <p className="text-sm text-muted-foreground">
          You receive 50% of the course fee when a student pays for a course at
          your institute. The instructor receives the other 50%.
        </p>
      </div>

      <Card>
        <CardHeader className="text-sm font-medium text-muted-foreground">
          Total earnings
        </CardHeader>
        <CardContent className="text-2xl font-bold">
          NPR{" "}
          {totalEarnings.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium">Payout history</h2>
          <p className="text-sm text-muted-foreground font-normal">
            Each row is your 50% share from a student payment for a course at
            your institute.
          </p>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-muted-foreground">No payouts yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-2 text-left font-medium">Date</th>
                    <th className="px-4 py-2 text-left font-medium">Course</th>
                    <th className="px-4 py-2 text-left font-medium">Total</th>
                    <th className="px-4 py-2 text-left font-medium">50%</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-4 py-2 text-muted-foreground">
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-2">{p.course_title ?? "—"}</td>
                      <td className="px-4 py-2">
                        NPR {Number(p.payment_amount).toFixed(2)}
                      </td>
                      <td className="px-4 py-2 font-medium">
                        NPR {Number(p.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
