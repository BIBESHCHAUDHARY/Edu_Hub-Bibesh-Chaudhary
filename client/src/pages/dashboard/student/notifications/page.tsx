import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNotificationContext } from "@/context/notification-context";

interface Notification {
  id: number;
  title: string;
  body?: string;
  type: string;
  read_at?: string;
  created_at: string;
}

export default function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const { setUnreadCount } = useNotificationContext();

  useEffect(() => {
    api
      .get("/notification/my")
      .then((res) => {
        const list = (res.data?.notifications as Notification[]) || [];
        setNotifications(list);
        if (typeof res.data?.unreadCount === "number") {
          setUnreadCount(res.data.unreadCount);
        }
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [setUnreadCount]);

  const handleMarkRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    api.patch(`/notification/${id}/read`).catch(() => {
      // On error, refetch later; keep optimistic UI.
    });
  };

  const handleMarkAllRead = () => {
    if (notifications.length === 0) return;
    setMarkingAll(true);
    api
      .patch("/notification/read-all")
      .then(() => {
        const now = new Date().toISOString();
        setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));
        setUnreadCount(0);
      })
      .finally(() => setMarkingAll(false));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your recent notifications
          </p>
        </div>
        {notifications.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={markingAll}
          >
            {markingAll ? "Marking..." : "Mark all as read"}
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading notifications...
          </p>
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Bell className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">
              No notifications yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`flex items-start justify-between gap-4 ${
                n.read_at ? "opacity-75" : ""
              }`}
            >
              <div className="flex-1">
                <CardHeader className="pb-2">
                  <p className="text-sm font-medium">{n.title}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  {n.body && (
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </CardContent>
              </div>
              {!n.read_at && (
                <div className="pr-4 pt-4">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs"
                    onClick={() => handleMarkRead(n.id)}
                  >
                    Mark as read
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
