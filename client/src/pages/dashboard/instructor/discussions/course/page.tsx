import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

type Post = {
  id: number;
  course_id: number;
  user_id: number;
  parent_id: number | null;
  content: string;
  created_at: string;
  author_name: string;
  author_role?: string;
};

export default function InstructorCourseDiscussionsPage() {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [courseTitle, setCourseTitle] = useState<string>("Course");
  const [posts, setPosts] = useState<Post[]>([]);
  const [answerDraft, setAnswerDraft] = useState<Record<number, string>>({});
  const [submittingFor, setSubmittingFor] = useState<number | null>(null);

  const courseIdNum = Number(courseId);

  const load = () => {
    if (!Number.isFinite(courseIdNum)) return;
    setLoading(true);
    Promise.all([
      api.get(`/discussion/course/${courseIdNum}`),
      api.get(`/course/${courseIdNum}`).catch(() => ({ data: { course: null } })),
    ])
      .then(([postsRes, courseRes]) => {
        setPosts(postsRes.data.posts || []);
        const title = courseRes.data?.course?.title;
        if (typeof title === "string" && title.trim() !== "") setCourseTitle(title);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to load discussions");
        setPosts([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const questions = useMemo(() => {
    return posts.filter((p) => p.parent_id == null);
  }, [posts]);

  const answersByQuestionId = useMemo(() => {
    const map: Record<number, Post[]> = {};
    posts.forEach((p) => {
      if (p.parent_id != null) {
        map[p.parent_id] = map[p.parent_id] || [];
        map[p.parent_id].push(p);
      }
    });
    return map;
  }, [posts]);

  const handleAnswer = (questionId: number) => {
    if (!Number.isFinite(courseIdNum)) return;
    const text = (answerDraft[questionId] || "").trim();
    if (!text) {
      toast.error("Please type an answer.");
      return;
    }
    setSubmittingFor(questionId);
    api
      .post(`/discussion/course/${courseIdNum}/reply`, {
        parent_id: questionId,
        content: text,
      })
      .then(() => {
        toast.success("Answer posted");
        setAnswerDraft((d) => ({ ...d, [questionId]: "" }));
        load();
      })
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to post answer")
      )
      .finally(() => setSubmittingFor(null));
  };

  if (!Number.isFinite(courseIdNum)) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Discussions</h1>
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground text-center">
            Invalid course id.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Q&A</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {courseTitle}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/instructor/discussions">Back</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[220px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading questions...</p>
        </div>
      ) : questions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No questions yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const answers = answersByQuestionId[q.id] || [];
            return (
              <Card key={q.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">
                    {q.author_name}
                    <span className="text-xs text-muted-foreground font-normal">
                      {" "}
                      · {new Date(q.created_at).toLocaleString()}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm whitespace-pre-wrap">{q.content}</p>

                  {answers.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-3">
                        {answers.map((a) => (
                          <div key={a.id} className="space-y-1">
                            <p className="text-sm font-medium">
                              {a.author_name}
                              <span className="text-xs text-muted-foreground font-normal">
                                {" "}
                                · {new Date(a.created_at).toLocaleString()}
                              </span>
                            </p>
                            <p className="text-sm whitespace-pre-wrap">
                              {a.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Your answer</p>
                    <Textarea
                      value={answerDraft[q.id] ?? ""}
                      onChange={(e) =>
                        setAnswerDraft((d) => ({ ...d, [q.id]: e.target.value }))
                      }
                      placeholder="Write an answer..."
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAnswer(q.id)}
                        disabled={submittingFor === q.id}
                      >
                        {submittingFor === q.id ? "Posting..." : "Post answer"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setAnswerDraft((d) => ({ ...d, [q.id]: "" }))
                        }
                        disabled={submittingFor === q.id}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

