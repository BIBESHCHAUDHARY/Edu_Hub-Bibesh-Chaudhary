import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "@/lib/api"; //get post
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export default function StudentCourseDetailPage() {
  const { courseId } = useParams(); //course id bata nikalxa
  const [course, setCourse] = useState<Record<string, unknown> | null>(null); //course detail object rakhinxa (title, description, price, institute_name, etc.
  const [content, setContent] = useState<
    Array<{  //kasto state ho haru xa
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
  const [progress, setProgress] = useState<{
    enrollment_id: number;
    progress_percent: number;
    completed_at: string | null;
    completed_content_ids: number[];
  } | null>(null);

  useEffect(() => {
    if (!courseId) return;
    //k k fetch hunxa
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
    ])
      .then(([courseRes, contentRes, reviewRes, enrollRes]) => { 
        setCourse(courseRes.data.course); //responce all
        setContent(contentRes.data.content || []);
        setReviews(reviewRes.data.reviews || []);
        // yeti enrool xa bhnaey progess data leyxa
        const isEnrolled = Boolean(enrollRes.data?.enrolled);
        setEnrolled(isEnrolled); 
        if (isEnrolled) { 
          return api
            .get(`/enrollment/course/${courseId}/progress`)
            .then((r) => setProgress(r.data));
        }
      })
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [courseId]);

  const price = Number(course?.price ?? 0); //price = 0 vayai free course
  const isPaidCourse = price > 0; //price > 0 vayai paid course
  const [payLoading, setPayLoading] = useState<"khalti" | "esewa" | null>(null);

  const handleEnroll = () => { 
    if (!isPaidCourse) {
      api
        .post("/enrollment/enroll", { course_id: Number(courseId) }) //free course vayai enrool na vayai paid ho bhaney hudaina
        .then(() => {
          toast.success("Enrolled successfully");
          setEnrolled(true);
        })
        .catch((err) =>
          toast.error(err.response?.data?.message || "Enrollment failed")
        );
      return;
    }
    // Paid course: must pay via gateway (handled by handlePayWithKhalti / handlePayWithEsewa)
    toast.info("Choose a payment method below.");
  };

  const handlePayWithKhalti = () => {
    setPayLoading("khalti");
    api
      .post("/payment/khalti/initiate", { course_id: Number(courseId) }) //backend dekhi url aauxa
      .then((res) => {
        const url = res.data?.payment_url;
        if (url) window.location.href = url; //url garara redirect हुन्छ
        else {
          toast.error("Could not start payment");
          setPayLoading(null);
        }
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Could not start payment");
        setPayLoading(null);
      });
  };

  const handlePayWithEsewa = () => {
    setPayLoading("esewa");
    api
      .post("/payment/esewa/initiate", { course_id: Number(courseId) }) //backend dekhi url rw form data aauxa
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
        toast.error(err.response?.data?.message || "Could not start payment");
        setPayLoading(null);
      });
  };

  if (loading || !course) return <div className="p-4">Loading...</div>; //enroll xa ke xaena progess dekhauxa,title and so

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
          {/* {course.instructor_name && (
            <p className="text-sm">
              <strong>Instructor:</strong> {course.instructor_name as string}
            </p>
          )} */}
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
        <h2 className="text-xl font-semibold mb-2">Reviews</h2>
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
