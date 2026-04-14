import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone } from "lucide-react";

type Submission = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

export default function AdminContactSubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get("/contact/admin/all")
      .then((res) => setSubmissions(res.data.submissions || []))
      .catch(() => setSubmissions([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contact submissions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Messages sent from the public Contact Us form
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading submissions...</p>
        </div>
      ) : submissions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-muted-foreground">No contact submissions yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => (
            <Card key={s.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">
                  {s.subject}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {s.first_name} {s.last_name} · {new Date(s.created_at).toLocaleString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-3 text-sm">
                  <a
                    className="inline-flex items-center gap-2 underline underline-offset-4"
                    href={`mailto:${s.email}`}
                  >
                    <Mail className="h-4 w-4" />
                    {s.email}
                  </a>
                  {s.phone ? (
                    <a
                      className="inline-flex items-center gap-2 underline underline-offset-4"
                      href={`tel:${s.phone}`}
                    >
                      <Phone className="h-4 w-4" />
                      {s.phone}
                    </a>
                  ) : null}
                </div>

                <Separator />
                <p className="text-sm whitespace-pre-wrap">{s.message}</p>

                <p className="text-xs text-muted-foreground">
                  Status: <span className="capitalize">{s.status}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

