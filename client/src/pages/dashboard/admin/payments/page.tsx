import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type PaymentRow = {
  id: number;
  student_id: number;
  course_id: number | null;
  amount: number;
  provider: string;
  status: string;
  created_at: string;
  student_name: string;
  student_email: string;
  course_title: string | null;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    api
      .get("/payment/admin/all")
      .then((r) => setPayments(r.data.payments || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = payments.filter((p) => {
    const matchSearch =
      !search ||
      (p.student_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.student_email || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.course_title || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      !statusFilter ||
      (p.status || "").toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  const statuses = Array.from(
    new Set(payments.map((p) => (p.status || "unknown").toLowerCase()))
  ).sort();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Payments</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          View payments by student, course, amount, provider, and status
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2 items-center">
              <Input
                placeholder="Search by student, email or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-xs"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">All statuses</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-sm text-muted-foreground">
              {filtered.length} payment{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">
                Loading payments...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm text-muted-foreground">
                No payments found.
              </p>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="bg-muted/50">Student</TableHead>
                    <TableHead className="bg-muted/50">Email</TableHead>
                    <TableHead className="bg-muted/50">Course</TableHead>
                    <TableHead className="bg-muted/50 text-right">
                      Amount (NPR)
                    </TableHead>
                    <TableHead className="bg-muted/50">Provider</TableHead>
                    <TableHead className="bg-muted/50">Status</TableHead>
                    <TableHead className="bg-muted/50">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">
                        {p.student_name || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.student_email || "—"}
                      </TableCell>
                      <TableCell>{p.course_title || "—"}</TableCell>
                      <TableCell className="text-right font-medium">
                        {Number(p.amount).toLocaleString()}
                      </TableCell>
                      <TableCell className="capitalize">
                        {p.provider || "—"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            (p.status || "").toLowerCase() === "completed"
                              ? "text-green-600 font-medium"
                              : (p.status || "").toLowerCase() === "failed"
                              ? "text-destructive"
                              : ""
                          }
                        >
                          {p.status || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {p.created_at
                          ? new Date(p.created_at).toLocaleString()
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
