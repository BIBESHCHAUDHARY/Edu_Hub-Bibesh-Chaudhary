import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Star } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

type DiscussionPost = {
  id: number;
  course_id: number;
  user_id: number;
  parent_id: number | null;
  content: string;
  created_at: string;
  author_name: string;
  author_role?: string;
};

export default function StudentCourseDetailPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Record<string, unknown> | null>(null);
  const [content, setContent] = useState<
    Array<{
      id: number;
      title: string;
      content_type: string;
      url?: string;
      file_path?: string;
    }>
  >([]);
  const [reviews, setReviews] = useState<
    Array<{ rating: number; comment?: string; student_name: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [myComment, setMyComment] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [progress, setProgress] = useState<{
    enrollment_id: number;
    progress_percent: number;
    completed_at: string | null;
    completed_content_ids: number[];
  } | null>(null);

  const [discussionPosts, setDiscussionPosts] = useState<DiscussionPost[]>([]);
  const [discussionLoading, setDiscussionLoading] = useState(false);
  const [questionDraft, setQuestionDraft] = useState("");
  const [postingQuestion, setPostingQuestion] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    Promise.all([
      api.get(`/course/${courseId}`),
      api
        .get(`/course/${courseId}/content`)
        .catch(() => ({ data: { content: [] } })),
      api
        .get(`/review/course/${courseId}`)
        .catch(() => ({ data: { reviews: [] } })),
      api
        .get(`/enrollment/check/${courseId}`)
        .catch(() => ({ data: { enrolled: false } })),
      api
        .get(`/review/course/${courseId}/me`)
        .catch(() => ({ data: { review: null } })),
    ])
      .then(([courseRes, contentRes, reviewRes, enrollRes, myReviewRes]) => {
        setCourse(courseRes.data.course);
        setContent(contentRes.data.content || []);
        setReviews(reviewRes.data.reviews || []);
        const isEnrolled = Boolean(enrollRes.data?.enrolled);
        setEnrolled(isEnrolled);
        const myReview = myReviewRes.data?.review;
        if (myReview) {
          setMyRating(myReview.rating);
          setMyComment(myReview.comment ?? "");
        }
        if (isEnrolled) {
          return api
            .get(`/enrollment/course/${courseId}/progress`)
            .then((r) => setProgress(r.data));
        }
      })
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [courseId]);

  const loadDiscussions = () => {
    if (!courseId) return;
    setDiscussionLoading(true);
    api
      .get(`/discussion/course/${courseId}`)
      .then((res) => setDiscussionPosts(res.data.posts || []))
      .catch((err) => {
        const msg =
          err.response?.data?.message || "Failed to load discussions";
        toast.error(msg);
        setDiscussionPosts([]);
      })
      .finally(() => setDiscussionLoading(false));
  };

  useEffect(() => {
    if (!courseId) return;
    if (!enrolled) return;
    loadDiscussions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, enrolled]);

  const price = Number(course?.price ?? 0);
  const isPaidCourse = price > 0;
  const [payLoading, setPayLoading] = useState<"khalti" | "esewa" | null>(null);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    if (!enrolled) {
      toast.error("You must be enrolled to leave a review.");
      return;
    }
    if (!myRating) {
      toast.error("Please select a rating between 1 and 5 stars.");
      return;
    }
    setSavingReview(true);
    api
      .post("/review/create", {
        course_id: Number(courseId),
        rating: myRating,
        comment: myComment.trim() || null,
      })
      .then(() => {
        toast.success("Review saved");
        return api
          .get(`/review/course/${courseId}`)
          .then((r) => setReviews(r.data.reviews || []));
      })
      .catch((err) => {
        const msg =
          err.response?.data?.message ||
          "Failed to save review. Make sure you are enrolled in this course.";
        toast.error(msg);
      })
      .finally(() => setSavingReview(false));
  };

  const handleEnroll = () => {
    if (!isPaidCourse) {
      api
        .post("/enrollment/enroll", { course_id: Number(courseId) })
        .then(() => {
          toast.success("Enrolled successfully");
          setEnrolled(true);
        })
        .catch((err) => {
          const msg = err.response?.data?.message || "Enrollment failed";
          const isFull = err.response?.status === 409;
          toast.error(
            isFull ? "Course is full. Maximum number of students reached." : msg
          );
        });
      return;
    }
    // Paid course: must pay via gateway (handled by handlePayWithKhalti / handlePayWithEsewa)
    toast.info("Choose a payment method below.");
  };

  const handlePayWithKhalti = () => {
    setPayLoading("khalti");
    api
      .post("/payment/khalti/initiate", { course_id: Number(courseId) })
      .then((res) => {
        const url = res.data?.payment_url;
        if (url) window.location.href = url;
        else {
          toast.error("Could not start payment");
          setPayLoading(null);
        }
      })
      .catch((err) => {
        const msg = err.response?.data?.message || "Could not start payment";
        const isFull = err.response?.status === 409;
        toast.error(
          isFull ? "Course is full. Maximum number of students reached." : msg
        );
        setPayLoading(null);
      });
  };

  const handlePayWithEsewa = () => {
    setPayLoading("esewa");
    api
      .post("/payment/esewa/initiate", { course_id: Number(courseId) })
      .then((res) => {
        const formUrl = res.data?.esewa_form_url;
        const formData = res.data?.form_data;
        if (!formUrl || !formData) {
          toast.error("Could not start payment");
          setPayLoading(null);
          return;
        }
        const form = document.createElement("form");
        form.method = "POST";
        form.action = formUrl;
        form.style.display = "none";
        Object.entries(formData).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(value);
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      })
      .catch((err) => {
        const msg = err.response?.data?.message || "Could not start payment";
        const isFull = err.response?.status === 409;
        toast.error(
          isFull ? "Course is full. Maximum number of students reached." : msg
        );
        setPayLoading(null);
      });
  };

  if (loading || !course) return <div className="p-4">Loading...</div>;

  const baseUrl =
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
    "http://localhost:3000";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-2xl font-semibold">
          {course.title as string}
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {course.description as string}
          </p>
          <p className="mt-2 text-sm">
            <strong>Institute:</strong> {course.institute_name as string}
          </p>
          {course.instructor_name != null && course.instructor_name !== "" && (
            <p className="text-sm">
              <strong>Instructor:</strong> {String(course.instructor_name)}
            </p>
          )}
          <p className="font-medium">NPR {Number(course.price) || 0}</p>
          {enrolled && progress && (
            <p className="text-sm text-muted-foreground">
              Progress: {progress.progress_percent}%
              {progress.completed_at && " · Completed"}
            </p>
          )}
          {!enrolled && (
            <div className="mt-4 flex flex-col gap-2">
              {isPaidCourse ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Pay with Khalti or eSewa to enroll
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={handlePayWithKhalti}
                      disabled={!!payLoading}
                      className="min-w-[140px]"
                    >
                      {payLoading === "khalti"
                        ? "Redirecting..."
                        : "Pay with Khalti"}
                    </Button>
                    <Button
                      onClick={handlePayWithEsewa}
                      variant="outline"
                      disabled={!!payLoading}
                      className="min-w-[140px]"
                    >
                      {payLoading === "esewa"
                        ? "Redirecting..."
                        : "Pay with eSewa"}
                    </Button>
                  </div>
                </>
              ) : (
                <Button onClick={handleEnroll}>Enroll Now</Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      {content.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-2">
            Course Content
            {enrolled && progress && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({progress.completed_content_ids?.length ?? 0}/{content.length}{" "}
                completed)
              </span>
            )}
          </h2>
          <ul className="space-y-4">
            {content.map((item) => {
              const isCompleted = progress?.completed_content_ids?.includes(
                item.id
              );
              const contentUrl =
                item.url ||
                (item.file_path
                  ? `${baseUrl}/uploads/${item.file_path}`
                  : null);
              const isVideo = item.content_type === "video";
              const isImage = item.content_type === "image";
              return (
                <li key={item.id} className="rounded-lg border p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{item.title}</span>
                    <span className="text-xs text-muted-foreground capitalize">
                      {item.content_type}
                    </span>
                  </div>
                  {enrolled && contentUrl && (
                    <div className="mt-2">
                      {isVideo && (
                        <video
                          src={contentUrl}
                          controls
                          className="max-w-full rounded-md max-h-64"
                          preload="metadata"
                        />
                      )}
                      {isImage && (
                        <a
                          href={contentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block"
                        >
                          <img
                            src={contentUrl}
                            alt={item.title}
                            className="max-w-full rounded-md max-h-64 object-contain"
                          />
                        </a>
                      )}
                      {!isVideo && !isImage && (
                        <a
                          href={contentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary text-sm"
                        >
                          Open / View
                        </a>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    {contentUrl && (
                      <a
                        href={contentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary text-sm"
                      >
                        {isVideo || isImage ? "Open in new tab" : "Open"}
                      </a>
                    )}
                    {enrolled && progress && !isCompleted && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          api
                            .post(
                              `/enrollment/${progress.enrollment_id}/content/${item.id}/complete`
                            )
                            .then((r) => {
                              toast.success(
                                r.data?.completed
                                  ? "Course completed!"
                                  : "Marked as complete"
                              );
                              setProgress((p) =>
                                p
                                  ? {
                                      ...p,
                                      progress_percent:
                                        r.data.progress_percent ??
                                        p.progress_percent,
                                      completed_at:
                                        r.data.completed_at ?? p.completed_at,
                                      completed_content_ids: [
                                        ...(p.completed_content_ids || []),
                                        item.id,
                                      ],
                                    }
                                  : p
                              );
                            })
                            .catch(() =>
                              toast.error("Failed to update progress")
                            );
                        }}
                      >
                        Mark complete
                      </Button>
                    )}
                    {enrolled && isCompleted && (
                      <span className="text-xs text-green-600 font-medium">
                        Completed
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-4 mb-2">
          <h2 className="text-xl font-semibold">Q&amp;A</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={loadDiscussions}
            disabled={!enrolled || discussionLoading}
          >
            Refresh
          </Button>
        </div>

        {!enrolled ? (
          <Card>
            <CardContent className="py-10 text-sm text-muted-foreground text-center">
              Enroll in this course to ask questions and view instructor answers.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="text-sm font-medium">Ask a question</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!courseId) return;
                    const q = questionDraft.trim();
                    if (!q) {
                      toast.error("Please type your question.");
                      return;
                    }
                    setPostingQuestion(true);
                    api
                      .post(`/discussion/course/${courseId}`, { content: q })
                      .then(() => {
                        toast.success("Question posted");
                        setQuestionDraft("");
                        loadDiscussions();
                      })
                      .catch((err) =>
                        toast.error(
                          err.response?.data?.message ||
                            "Failed to post question"
                        )
                      )
                      .finally(() => setPostingQuestion(false));
                  }}
                  className="space-y-2"
                >
                  <Textarea
                    value={questionDraft}
                    onChange={(e) => setQuestionDraft(e.target.value)}
                    placeholder="Write your question for the instructor..."
                  />
                  <Button type="submit" disabled={postingQuestion}>
                    {postingQuestion ? "Posting..." : "Post question"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {discussionLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[180px] gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">
                  Loading discussions...
                </p>
              </div>
            ) : discussionPosts.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-sm text-muted-foreground text-center">
                  No questions yet. Be the first to ask.
                </CardContent>
              </Card>
            ) : (
              (() => {
                const questions = discussionPosts.filter(
                  (p) => p.parent_id == null
                );
                const answersByQuestion: Record<number, DiscussionPost[]> = {};
                discussionPosts.forEach((p) => {
                  if (p.parent_id != null) {
                    answersByQuestion[p.parent_id] =
                      answersByQuestion[p.parent_id] || [];
                    answersByQuestion[p.parent_id].push(p);
                  }
                });

                return (
                  <div className="space-y-4">
                    {questions.map((q) => (
                      <Card key={q.id}>
                        <CardHeader className="pb-2">
                          <p className="text-sm font-medium">
                            {q.author_name}
                            <span className="text-xs text-muted-foreground font-normal">
                              {" "}
                              · {new Date(q.created_at).toLocaleString()}
                            </span>
                          </p>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-sm whitespace-pre-wrap">
                            {q.content}
                          </p>
                          {(answersByQuestion[q.id] || []).length > 0 ? (
                            <>
                              <Separator />
                              <div className="space-y-3">
                                {(answersByQuestion[q.id] || []).map((a) => (
                                  <div key={a.id} className="space-y-1">
                                    <p className="text-sm font-medium">
                                      {a.author_name}
                                      <span className="text-xs text-muted-foreground font-normal">
                                        {" "}
                                        ·{" "}
                                        {new Date(
                                          a.created_at
                                        ).toLocaleString()}
                                      </span>
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap">
                                      {a.content}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              Waiting for instructor response.
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-2">Reviews</h2>
        {enrolled && (
          <Card className="mb-4">
            <CardContent className="pt-4 space-y-3">
              <h3 className="text-sm font-medium">Your rating</h3>
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMyRating(value)}
                      className="p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          (myRating ?? 0) >= value
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {(myRating ?? 0) > 0 ? `${myRating}/5` : "Select rating"}
                  </span>
                </div>
                <textarea
                  className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="Share your experience (optional)..."
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                />
                <Button type="submit" size="sm" disabled={savingReview}>
                  {savingReview ? "Saving..." : "Submit review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No reviews yet.</p>
        ) : (
          <ul className="space-y-2">
            {reviews.map((r, i) => (
              <li key={i}>
                <strong>{r.student_name}</strong> — {r.rating}/5{" "}
                {r.comment && `— ${r.comment}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
