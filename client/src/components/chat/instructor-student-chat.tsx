import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Mode = "instructor" | "student";

type Conversation =
  | { instructor_id: number; full_name: string; email: string }
  | { student_id: number; full_name: string; email: string };

type ChatMessage = {
  id: number;
  sender_user_id: number;
  body: string;
  created_at: string;
};

type Props = {
  mode: Mode;
  token: string;
  myUserId: number;
  mySpecificId: number;
};

export default function InstructorStudentChat({
  mode,
  token,
  myUserId,
  mySpecificId,
}: Props) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedPeerKey, setSelectedPeerKey] = useState<string | null>(null);
  const [instructorId, setInstructorId] = useState<number | null>(null);
  const [studentId, setStudentId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const path =
      mode === "student"
        ? "/chat/student/conversations"
        : "/chat/instructor/conversations";
    api
      .get(path)
      .then((res) => {
        setConversations(res.data.conversations || []);
      })
      .catch(() => {
        setConversations([]);
        toast.error("Could not load conversations");
      })
      .finally(() => setLoadingList(false));
  }, [mode]);

  const selectConversation = useCallback(
    (insId: number, studId: number) => {
      setInstructorId(insId);
      setStudentId(studId);
      setSelectedPeerKey(`${insId}:${studId}`);
      setMessages([]);
      setLoadingMessages(true);
      api
        .get(`/chat/messages/${insId}/${studId}`)
        .then((res) => {
          const raw = res.data.messages || [];
          setMessages(
            raw.map(
              (m: {
                id: number;
                sender_user_id: number;
                body: string;
                created_at: string;
              }) => ({
                id: m.id,
                sender_user_id: m.sender_user_id,
                body: m.body,
                created_at: m.created_at,
              })
            )
          );
        })
        .catch(() => {
          toast.error("Could not load messages");
          setMessages([]);
        })
        .finally(() => setLoadingMessages(false));
    },
    []
  );

  useEffect(() => {
    if (instructorId == null || studentId == null || !token) return;

    const socket = getSocket(token);
    if (!socket) return;

    socket.emit("chat:join", { instructorId, studentId });

    const onMessage = (msg: {
      id: number;
      instructorId: number;
      studentId: number;
      senderUserId: number;
      body: string;
      createdAt: string;
    }) => {
      if (
        msg.instructorId !== instructorId ||
        msg.studentId !== studentId
      ) {
        return;
      }
      setMessages((prev) => {
        if (prev.some((p) => p.id === msg.id)) return prev;
        return [
          ...prev,
          {
            id: msg.id,
            sender_user_id: msg.senderUserId,
            body: msg.body,
            created_at: msg.createdAt,
          },
        ];
      });
    };

    const onError = (payload: { message?: string }) => {
      toast.error(payload?.message || "Chat error");
    };

    socket.on("chat:message", onMessage);
    socket.on("chat:error", onError);

    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:error", onError);
    };
  }, [token, instructorId, studentId]);

  const send = () => {
    const t = draft.trim();
    if (!t || instructorId == null || studentId == null || !token) return;
    const socket = getSocket(token);
    if (!socket?.connected) {
      toast.error("Not connected. Please wait or refresh.");
      return;
    }
    setSending(true);
    socket.emit("chat:send", { instructorId, studentId, text: t });
    setDraft("");
    setSending(false);
  };

  const peerLabel = (c: Conversation) => {
    if ("instructor_id" in c) return c.full_name;
    return c.full_name;
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Chat in real time with your{" "}
          {mode === "student" ? "instructors" : "students"} from enrolled
          courses.
        </p>
      </div>

      <Card className="overflow-hidden flex flex-col min-h-[420px] max-h-[calc(100vh-12rem)] border shadow-sm">
        <div className="flex flex-1 min-h-0 divide-x">
          <div className="w-full sm:w-72 shrink-0 flex flex-col border-r bg-muted/20">
            <CardHeader className="py-3 px-4 border-b">
              <CardTitle className="text-sm font-medium">Conversations</CardTitle>
            </CardHeader>
            <div className="flex-1 overflow-y-auto p-2">
              {loadingList ? (
                <div className="flex justify-center py-8">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
              ) : conversations.length === 0 ? (
                <p className="text-sm text-muted-foreground px-2 py-4 text-center">
                  {mode === "student"
                    ? "Enroll in a course to message an instructor."
                    : "Students from your courses will appear here."}
                </p>
              ) : (
                <ul className="space-y-1">
                  {conversations.map((c) => {
                    const insId =
                      "instructor_id" in c ? c.instructor_id : mySpecificId;
                    const studId =
                      "student_id" in c ? c.student_id : mySpecificId;
                    const key = `${insId}:${studId}`;
                    const active = selectedPeerKey === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => selectConversation(insId, studId)}
                          className={cn(
                            "w-full text-left rounded-lg px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-primary/15 text-primary font-medium"
                              : "hover:bg-muted text-foreground"
                          )}
                        >
                          <span className="line-clamp-2">{peerLabel(c)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            {instructorId == null || studentId == null ? (
              <CardContent className="flex flex-1 items-center justify-center text-muted-foreground text-sm py-16">
                Select a conversation to start messaging.
              </CardContent>
            ) : (
              <>
                <CardHeader className="py-3 px-4 border-b shrink-0">
                  <CardTitle className="text-base font-medium">
                    {mode === "student"
                      ? (
                          conversations.find(
                            (c) =>
                              "instructor_id" in c &&
                              c.instructor_id === instructorId
                          ) as { full_name?: string } | undefined
                        )?.full_name ?? "Instructor"
                      : (
                          conversations.find(
                            (c) =>
                              "student_id" in c && c.student_id === studentId
                          ) as { full_name?: string } | undefined
                        )?.full_name ?? "Student"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col min-h-0 p-0">
                  <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                    {loadingMessages ? (
                      <div className="flex justify-center py-12">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    ) : (
                      messages.map((m) => {
                        const mine = m.sender_user_id === myUserId;
                        return (
                          <div
                            key={m.id}
                            className={cn(
                              "flex",
                              mine ? "justify-end" : "justify-start"
                            )}
                          >
                            <div
                              className={cn(
                                "max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm",
                                mine
                                  ? "bg-primary text-primary-foreground rounded-br-md"
                                  : "bg-muted text-foreground rounded-bl-md"
                              )}
                            >
                              <p className="whitespace-pre-wrap wrap-break-word">
                                {m.body}
                              </p>
                              <p
                                className={cn(
                                  "text-[10px] mt-1 opacity-70",
                                  mine ? "text-primary-foreground/80" : ""
                                )}
                              >
                                {new Date(m.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={listEndRef} />
                  </div>
                  <div className="border-t p-3 flex gap-2 shrink-0 bg-background">
                    <Textarea
                      placeholder="Type a message…"
                      className="min-h-[44px] max-h-32 resize-y"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          send();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      className="shrink-0 self-end"
                      disabled={sending || !draft.trim()}
                      onClick={send}
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
