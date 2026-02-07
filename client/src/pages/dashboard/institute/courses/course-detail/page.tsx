import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Video, Image, Link2, Trash2, ArrowLeft } from "lucide-react";

interface ContentItem {
  id: number;
  title: string;
  content_type: string;
  file_path?: string;
  url?: string;
  sort_order: number;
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
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content_type: "video",
    url: "",
    sort_order: "0",
    file: null as File | null,
  });

  const apiBase =
    import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000/api";
  const baseUrl = apiBase.replace("/api", "") || "http://localhost:3000";

  const fetchCourse = () => { 
    if (!courseId) return;
    api
      .get(`/course/${courseId}`)
      .then((r) => setCourse(r.data.course))
      .catch(() => setCourse(null));
  };
  const fetchContent = () => { 
    if (!courseId) return;
    api
      .get(`/course/${courseId}/content`)
      .then((r) => setContent(r.data.content || []))
      .catch(() => setContent([]));
  };

  useEffect(() => {
    if (!courseId) return;
    Promise.all([ //Load both course info and content together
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

// Title is required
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
    //yeti file upload ho bhaney
    if (form.file) {
      const fd = new FormData();
      //backend ley chaiyeko form data ma halyo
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
        .then((data) => {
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
        <CardHeader>
          <h2 className="text-lg font-medium">Course info</h2>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p className="text-muted-foreground">
            {course.description as string}
          </p>
          <p>
            <strong>Institute:</strong> {course.institute_name as string}
          </p>
          <p>
            <strong>Price:</strong> NPR {Number(course.price) ?? 0}
          </p>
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
