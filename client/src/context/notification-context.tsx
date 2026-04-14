import { createContext, useContext, useCallback, useState } from "react";
import { api } from "@/lib/api";

type NotificationContextValue = {
  unreadCount: number;
  setUnreadCount: (value: number | ((prev: number) => number)) => void;
  refreshUnreadCount: () => Promise<void>;
};

const NotificationContext = createContext<NotificationContextValue | null>(
  null
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [unreadCount, setUnreadCountState] = useState(0);

  const setUnreadCount = useCallback(
    (value: number | ((prev: number) => number)) => {
      setUnreadCountState((prev) =>
        typeof value === "function" ? (value as (p: number) => number)(prev) : value
      );
    },
    []
  );

  const refreshUnreadCount = useCallback(async () => {
    try {
      const res = await api.get("/notification/my", {
        params: { unread: "true" },
      });
      const count =
        typeof res.data?.unreadCount === "number"
          ? res.data.unreadCount
          : (res.data?.notifications?.length as number | undefined) ?? 0;
      setUnreadCountState(count);
    } catch {
      // ignore
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, setUnreadCount, refreshUnreadCount }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotificationContext must be used within NotificationProvider");
  }
  return ctx;
};

