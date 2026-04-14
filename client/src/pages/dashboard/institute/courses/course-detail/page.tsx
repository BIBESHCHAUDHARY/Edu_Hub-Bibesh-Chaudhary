import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Video, Image, Link2, Trash2, ArrowLeft, Star, Pencil } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContentItem {
  id: number;
  title: string;
  content_type: string;
  file_path?: string;
  url?: string;
  sort_order: number;
}

interface InstructorOption {
  instructorId: number;
  full_name: string;
}

export default function InstituteCourseDetailPage() {
  const { courseId } = useParams();
  const location = useLocation();
  const isInstructor = location.pathname.includes("/instructor/");
  const coursesPath = isInstructor
    ? "/dashboard/instructor/courses"
    : "/dashboard/institute/courses";
  const [course, setCourse] = useState<Record<string, unknown> | null>(null);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [enrollments, setEnrollments] = useState<
    Array<{
      id: number;
      student_name: string;
      student_email: string;
      enrolled_at: string;
      progress_percent: number;
      completed_at: string | null;
    }>
  >([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);
  const [reviews, setReviews] = useState<
    Array<{
      id: number;
      rating: number;
      comment?: string;
      student_name: string;
      created_at: string;
    }>
  >([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content_type: "video",
    url: "",
    sort_order: "0",
    file: null as File | null,
  });
  const [editingCourse, setEditingCourse] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [instructorOptions, setInstructorOptions] = useState<InstructorOption[]>(
    []
  );
  const [courseEdit, setCourseEdit] = useState({
    title: "",
    description: "",
    duration_hours: "",
    price: "",
    max_students: "",
    thumbnail_url: "",
    is_active: true,
    instructor_id: "" as string,
  });

  const apiBase =
    import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000/api";
  const baseUrl = apiBase.replace("/api", "") || "http://localhost:3000";

  const fetchContent = () => {
    if (!courseId) return;
    api
      .get(`/course/${courseId}/content`)
      .then((r) => setContent(r.data.content || []))
      .catch(() => setContent([]));
  };

  useEffect(() => {
    if (!courseId) return;
    Promise.all([
      api.get(`/course/${courseId}`),
      api.get(`/course/${courseId}/content`),
    ])
      .then(([courseRes, contentRes]) => {
        setCourse(courseRes.data.course);
        setContent(contentRes.data.content || []);
      })
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [courseId]);

  useEffect(() => {
    if (!courseId) return;
    setEnrollmentsLoading(true);
    api
      .get(`/enrollment/course/${courseId}/enrollments`)
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch(() => setEnrollments([]))
      .finally(() => setEnrollmentsLoading(false));
  }, [courseId]);

  useEffect(() => {
    if (!courseId) return;
    api
      .get(`/review/course/${courseId}`)
      .then((res) => {
        setReviews(res.data.reviews || []);
        setAverageRating(res.data.averageRating ?? null);
        setTotalReviews(res.data.totalReviews ?? 0);
      })
      .catch(() => {
        setReviews([]);
        setAverageRating(null);
        setTotalReviews(0);
      });
  }, [courseId]);

  useEffect(() => {
    if (!course) return;
    setCourseEdit({
      title: String(course.title ?? ""),
      description: String(course.description ?? ""),
      duration_hours:
        course.duration_hours != null ? String(course.duration_hours) : "",
      price: course.price != null ? String(course.price) : "",
      max_students:
        course.max_students != null ? String(course.max_students) : "",
      thumbnail_url: String(course.thumbnail_url ?? ""),
      is_active: Boolean(course.is_active),
      instructor_id:
        course.instructor_id != null ? String(course.instructor_id) : "",
    });
  }, [course]);

  useEffect(() => {
    if (isInstructor) return;
    api
      .get("/instructor/list")
      .then((r) => setInstructorOptions(r.data.instructors || []))
      .catch(() => setInstructorOptions([]));
  }, [isInstructor]);

  const resetCourseEditFromState = () => {
    if (!course) return;
    setCourseEdit({
      title: String(course.title ?? ""),
      description: String(course.description ?? ""),
      duration_hours:
        course.duration_hours != null ? String(course.duration_hours) : "",
      price: course.price != null ? String(course.price) : "",
      max_students:
        course.max_students != null ? String(course.max_students) : "",
      thumbnail_url: String(course.thumbnail_url ?? ""),
      is_active: Boolean(course.is_active),
      instructor_id:
        course.instructor_id != null ? String(course.instructor_id) : "",
    });
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    if (!courseEdit.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSavingCourse(true);
    try {
      const body: Record<string, unknown> = {
        title: courseEdit.title.trim(),
        description: courseEdit.description.trim() || null,
        is_active: courseEdit.is_active,
      };
      if (courseEdit.duration_hours.trim() !== "") {
        const n = Number(courseEdit.duration_hours);
        body.duration_hours = Number.isNaN(n) ? null : n;
      } else {
        body.duration_hours = null;
      }
      if (courseEdit.price.trim() !== "") {
        const n = Number(courseEdit.price);
        body.price = Number.isNaN(n) ? null : n;
      } else {
        body.price = null;
      }
      if (courseEdit.max_students.trim() !== "") {
        const n = parseInt(courseEdit.max_students, 10);
        body.max_students = Number.isNaN(n) ? null : n;
      } else {
        body.max_students = null;
      }
      body.thumbnail_url = courseEdit.thumbnail_url.trim() || null;
      if (!isInstructor) {
        body.instructor_id =
          courseEdit.instructor_id === ""
            ? null
            : Number(courseEdit.instructor_id);
      }
      await api.put(`/course/update/${courseId}`, body);
      toast.success("Course updated");
      setEditingCourse(false);
      const courseRes = await api.get(`/course/${courseId}`);
      setCourse(courseRes.data.course);
    } catch (err: unknown) {
      const ax = err as {
        response?: { data?: { message?: string } };
      };
      toast.error(ax.response?.data?.message || "Failed to update course");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleAddContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.file && !form.url?.trim()) {
      toast.error("Provide either a file or URL");
      return;
    }
    setAdding(true);
    if (form.file) {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("content_type", form.content_type);
      fd.append("sort_order", form.sort_order);
      if (form.url?.trim()) fd.append("url", form.url.trim());
      fd.append("file", form.file);
      const token = (() => {
        try {
          const raw = localStorage.getItem("persist:root");
          if (!raw) return null;
          const parsed = JSON.parse(raw);
          const auth = parsed?.authentication;
          if (!auth) return null;
          const authParsed = JSON.parse(auth);
          return authParsed?.token ?? null;
        } catch {
          return null;
        }
      })();
      fetch(`${apiBase}/course/${courseId}/content/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
        credentials: "include",
      })
        .then((res) => {
          if (!res.ok) return res.json().then((d) => Promise.reject(d));
          return res.json();
        })
        .then(() => {
          toast.success("Resource added");
          setForm({
            title: "",
            content_type: "video",
            url: "",
            sort_order: String(content.length),
            file: null,
          });
          fetchContent();
        })
        .catch((err) => toast.error(err?.message || "Failed to add resource"))
        .finally(() => setAdding(false));
    } else {
      api
        .post(`/course/${courseId}/content`, {
          title: form.title.trim(),
          content_type: form.content_type,
          url: form.url?.trim() || undefined,
          sort_order: Number(form.sort_order) || 0,
        })
        .then(() => {
          toast.success("Resource added");
          setForm({
            title: "",
            content_type: "video",
            url: "",
            sort_order: String(content.length),
            file: null,
          });
          fetchContent();
        })
        .catch((err) =>
          toast.error(err.response?.data?.message || "Failed to add resource")
        )
        .finally(() => setAdding(false));
    }
  };

  const handleDeleteContent = (contentId: number) => {
    if (!courseId || !confirm("Delete this resource?")) return;
    api
      .delete(`/course/${courseId}/content/${contentId}`)
      .then(() => {
        toast.success("Deleted");
        fetchContent();
      })
      .catch(() => toast.error("Failed to delete"));
  };

  if (loading || !course) return <div className="p-4">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={coursesPath}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">{course.title as string}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Add and maintain photos, videos, and links for this course. Students
            will see these resources after enrolling.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <h2 className="text-lg font-medium">Course info</h2>
          {!editingCourse ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingCourse(true)}
            >
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {!editingCourse ? (
            <div className="space-y-1">
              <p className="text-muted-foreground whitespace-pre-wrap">
                {(course.description as string) || "—"}
              </p>
              <p>
                <strong>Institute:</strong> {course.institute_name as string}
              </p>
              <p>
                <strong>Created by:</strong>{" "}
                {course.instructor_name
                  ? `Instructor (${String(course.instructor_name)})`
                  : "Institute"}
              </p>
              {course.duration_hours != null && (
                <p>
                  <strong>Duration (hours):</strong>{" "}
                  {Number(course.duration_hours)}
                </p>
              )}
              <p>
                <strong>Price:</strong> NPR {Number(course.price) ?? 0}
              </p>
              {course.thumbnail_url ? (
                <p className="truncate">
                  <strong>Thumbnail:</strong>{" "}
                  <span className="text-muted-foreground">
                    {String(course.thumbnail_url)}
                  </span>
                </p>
              ) : null}
              <p>
                <strong>Published:</strong>{" "}
                {course.is_active ? "Yes" : "No (hidden from catalog)"}
              </p>
              {course.max_students != null && (
                <p>
                  <strong>Enrolled:</strong> {enrollments.length} /{" "}
                  {Number(course.max_students)}
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="course-title">Title</Label>
                <Input
                  id="course-title"
                  value={courseEdit.title}
                  onChange={(e) =>
                    setCourseEdit((c) => ({ ...c, title: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-description">Description</Label>
                <Textarea
                  id="course-description"
                  value={courseEdit.description}
                  onChange={(e) =>
                    setCourseEdit((c) => ({
                      ...c,
                      description: e.target.value,
                    }))
                  }
                  rows={4}
                  className="resize-y min-h-[100px]"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="course-duration">Duration (hours)</Label>
                  <Input
                    id="course-duration"
                    type="number"
                    min={0}
                    step={0.5}
                    value={courseEdit.duration_hours}
                    onChange={(e) =>
                      setCourseEdit((c) => ({
                        ...c,
                        duration_hours: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-price">Price (NPR)</Label>
                  <Input
                    id="course-price"
                    type="number"
                    min={0}
                    step={0.01}
                    value={courseEdit.price}
                    onChange={(e) =>
                      setCourseEdit((c) => ({ ...c, price: e.target.value }))
                    }
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="course-cap">Max students</Label>
                  <Input
                    id="course-cap"
                    type="number"
                    min={1}
                    value={courseEdit.max_students}
                    onChange={(e) =>
                      setCourseEdit((c) => ({
                        ...c,
                        max_students: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-thumb">Thumbnail URL</Label>
                  <Input
                    id="course-thumb"
                    type="url"
                    value={courseEdit.thumbnail_url}
                    onChange={(e) =>
                      setCourseEdit((c) => ({
                        ...c,
                        thumbnail_url: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>
              {!isInstructor ? (
                <div className="space-y-2">
                  <Label>Assigned instructor</Label>
                  <Select
                    value={courseEdit.instructor_id || "none"}
                    onValueChange={(v) =>
                      setCourseEdit((c) => ({
                        ...c,
                        instructor_id: v === "none" ? "" : v,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Institute only (no instructor)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Institute only</SelectItem>
                      {instructorOptions.map((inst) => (
                        <SelectItem
                          key={inst.instructorId}
                          value={String(inst.instructorId)}
                        >
                          {inst.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div className="space-y-0.5">
                  <Label htmlFor="course-active">Published</Label>
                  <p className="text-xs text-muted-foreground font-normal">
                    When off, the course is hidden from the public catalog.
                  </p>
                </div>
                <Switch
                  id="course-active"
                  checked={courseEdit.is_active}
                  onCheckedChange={(checked) =>
                    setCourseEdit((c) => ({ ...c, is_active: checked }))
                  }
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={savingCourse}>
                  {savingCourse ? "Saving…" : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingCourse}
                  onClick={() => {
                    resetCourseEditFromState();
                    setEditingCourse(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium">Enrolled students</h2>
          <p className="text-sm text-muted-foreground font-normal">
            People enrolled in this course. Only visible to institute,
            instructor, and admin.
          </p>
        </CardHeader>
        <CardContent>
          {enrollmentsLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : enrollments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No enrollments yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-2 text-left font-medium">Name</th>
                    <th className="px-4 py-2 text-left font-medium">Email</th>
                    <th className="px-4 py-2 text-left font-medium">
                      Enrolled
                    </th>
                    <th className="px-4 py-2 text-left font-medium">
                      Progress
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="px-4 py-2">{e.student_name}</td>
                      <td className="px-4 py-2 text-muted-foreground">
                        {e.student_email}
                      </td>
                      <td className="px-4 py-2 text-muted-foreground">
                        {new Date(e.enrolled_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        {e.progress_percent}%
                        {e.completed_at ? " (Completed)" : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium">Ratings &amp; Reviews</h2>
          <p className="text-sm text-muted-foreground font-normal">
            Student ratings and reviews for this course. Only visible to course
            creator (institute or instructor).
          </p>
        </CardHeader>
        <CardContent>
          {totalReviews === 0 ? (
            <p className="text-sm text-muted-foreground">
              No ratings or reviews yet.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="text-lg font-semibold">
                    {averageRating != null
                      ? Number(averageRating).toFixed(1)
                      : "—"}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
                </span>
              </div>
              <ul className="space-y-3 divide-y divide-border">
                {reviews.map((r) => (
                  <li key={r.id} className="pt-3 first:pt-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{r.student_name}</span>
                      <span className="flex items-center gap-0.5 text-amber-500">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              r.rating >= star
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/40"
                            }`}
                          />
                        ))}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {r.created_at
                          ? new Date(r.created_at).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                    {r.comment && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {r.comment}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium">
            Add resource (photo, video, link, document)
          </h2>
          <p className="text-sm text-muted-foreground font-normal">
            Upload a file (image, video, PDF) or paste a URL. You can add
            multiple resources and reorder or delete them below.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddContent} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="Resource title"
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  value={form.content_type}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content_type: e.target.value }))
                  }
                >
                  <option value="video">Video</option>
                  <option value="image">Image</option>
                  <option value="link">Link</option>
                  <option value="document">Document</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>URL (optional if uploading file)</Label>
                <Input
                  type="url"
                  value={form.url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, url: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>Order (0 = first)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sort_order: e.target.value }))
                  }
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Or upload file (photo/video/PDF)</Label>
              <Input
                type="file"
                accept="image/*,video/*,.pdf"
                onChange={(e) =>
                  setForm((f) => ({ ...f, file: e.target.files?.[0] ?? null }))
                }
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={adding}>
                {adding ? "Adding..." : "Add resource"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setForm({
                    title: "",
                    content_type: "video",
                    url: "",
                    sort_order: "0",
                    file: null,
                  })
                }
              >
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium">
            Course content ({content.length})
          </h2>
          <p className="text-sm text-muted-foreground font-normal">
            Manage resources: delete or reorder as needed. Changes are visible
            to enrolled students.
          </p>
        </CardHeader>
        <CardContent>
          {content.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No resources yet. Add photos, videos, links, or documents above.
            </p>
          ) : (
            <ul className="space-y-3">
              {content.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    {item.content_type === "video" && (
                      <Video className="h-4 w-4 text-muted-foreground" />
                    )}
                    {item.content_type === "image" && (
                      <Image className="h-4 w-4 text-muted-foreground" />
                    )}
                    {(item.content_type === "link" ||
                      item.content_type === "document") && (
                      <Link2 className="h-4 w-4 text-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.content_type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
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
                        View
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteContent(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
