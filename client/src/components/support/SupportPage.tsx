import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

type Ticket = {
  id: number;
  subject: string;
  message: string;
  status: string;
  admin_reply?: string | null;
  replied_at?: string | null;
  created_at: string;
};

export default function SupportPage({ roleLabel }: { roleLabel: string }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const sortedTickets = useMemo(() => {
    return [...tickets].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [tickets]);

  const loadTickets = () => {
    setLoading(true);
    api
      .get("/support/my")
      .then((res) => setTickets(res.data.tickets || []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = subject.trim();
    const m = message.trim();
    if (!s || !m) {
      toast.error("Please provide a subject and message.");
      return;
    }
    setSubmitting(true);
    api
      .post("/support/create", { subject: s, message: m })
      .then(() => {
        toast.success("Support request submitted");
        setSubject("");
        setMessage("");
        loadTickets();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to submit request");
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Ask for help as a {roleLabel}. An admin will respond to your ticket.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium">New request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Short summary (e.g., Payment issue, Course access...)"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue and any relevant details..."
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit request"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">My tickets</h2>
          <Button variant="outline" size="sm" onClick={loadTickets} disabled={loading}>
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[180px] gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Loading tickets...</p>
          </div>
        ) : sortedTickets.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-sm text-muted-foreground text-center">
              No tickets yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedTickets.map((t) => (
              <Card key={t.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">
                    {t.subject}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Status:{" "}
                    <span className="font-medium capitalize">{t.status}</span> ·{" "}
                    {new Date(t.created_at).toLocaleString()}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm whitespace-pre-wrap">{t.message}</p>
                  {t.admin_reply ? (
                    <>
                      <Separator />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Admin reply</p>
                        <p className="text-sm whitespace-pre-wrap">{t.admin_reply}</p>
                        {t.replied_at && (
                          <p className="text-xs text-muted-foreground">
                            Replied: {new Date(t.replied_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Waiting for admin response.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

