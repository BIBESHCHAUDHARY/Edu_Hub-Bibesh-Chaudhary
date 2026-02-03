import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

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
    ])
      .then(([courseRes, contentRes, reviewRes, enrollRes]) => {
        setCourse(courseRes.data.course);
        setContent(contentRes.data.content || []);
        setReviews(reviewRes.data.reviews || []);
        setEnrolled(Boolean(enrollRes.data?.enrolled));
      })
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [courseId]);

  const price = Number(course?.price ?? 0);
  const isPaidCourse = price > 0;
  const [payLoading, setPayLoading] = useState<"khalti" | "esewa" | null>(null);

  const handleEnroll = () => {
    if (!isPaidCourse) {
      api
        .post("/enrollment/enroll", { course_id: Number(courseId) })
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
        toast.error(err.response?.data?.message || "Could not start payment");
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
        toast.error(err.response?.data?.message || "Could not start payment");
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
          <p className="mt-2">Institute: {course.institute_name as string}</p>
          <p className="font-medium">NPR {Number(course.price) || 0}</p>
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
          <h2 className="text-xl font-semibold mb-2">Course Content</h2>
          <ul className="space-y-2">
            {content.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <span>{item.title}</span>
                <span className="text-sm text-muted-foreground">
                  ({item.content_type})
                </span>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary text-sm"
                  >
                    Open
                  </a>
                )}
                {item.file_path && (
                  <a
                    href={`${baseUrl}/uploads/${item.file_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary text-sm"
                  >
                    Download
                  </a>
                )}
              </li>
            ))}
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
