import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Headphones } from "lucide-react";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<
    Array<{
      id: number;
      user_id: number;
      user_role: string;
      subject: string;
      message: string;
      status: string;
      admin_reply?: string | null;
      replied_at?: string | null;
      full_name: string;
      email: string;
      created_at: string;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [replyDraft, setReplyDraft] = useState<Record<number, string>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const loadTickets = () => {
    setLoading(true);
    api
      .get("/support/admin/all")
      .then((res) => setTickets(res.data.tickets || []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleReply = (ticketId: number) => {
    const text = (replyDraft[ticketId] || "").trim();
    if (!text) {
      toast.error("Please type a reply.");
      return;
    }
    setSubmittingId(ticketId);
    api
      .patch(`/support/${ticketId}/reply`, { admin_reply: text })
      .then(() => {
        toast.success("Reply sent (ticket closed)");
        setReplyDraft((d) => ({ ...d, [ticketId]: "" }));
        loadTickets();
      })
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to send reply")
      )
      .finally(() => setSubmittingId(null));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support Tickets</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          View and respond to user support requests
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Headphones className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">
              No support tickets yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={loadTickets}>
              Refresh
            </Button>
          </div>
          {tickets.map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">
                  {t.subject}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t.full_name} · {t.email} ·{" "}
                  <span className="capitalize">{t.user_role}</span>
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm whitespace-pre-wrap">{t.message}</p>
                <p className="text-xs text-muted-foreground">
                  Status: <span className="capitalize">{t.status}</span> ·{" "}
                  {new Date(t.created_at).toLocaleString()}
                </p>

                {t.admin_reply ? (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Admin reply</p>
                      <p className="text-sm whitespace-pre-wrap">
                        {t.admin_reply}
                      </p>
                      {t.replied_at && (
                        <p className="text-xs text-muted-foreground">
                          Replied: {new Date(t.replied_at).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Separator />
                    <p className="text-sm font-medium">Reply</p>
                    <Textarea
                      value={replyDraft[t.id] ?? ""}
                      onChange={(e) =>
                        setReplyDraft((d) => ({ ...d, [t.id]: e.target.value }))
                      }
                      placeholder="Write a response to the user..."
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleReply(t.id)}
                        disabled={submittingId === t.id}
                      >
                        {submittingId === t.id ? "Sending..." : "Send reply"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setReplyDraft((d) => ({ ...d, [t.id]: "" }))
                        }
                        disabled={submittingId === t.id}
                      >
                        Clear
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Sending a reply will close the ticket.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
