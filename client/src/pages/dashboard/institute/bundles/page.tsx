import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Bundle = {
  id: number;
  name: string;
  description?: string;
  price: number;
  course_ids: number[];
  is_active?: boolean;
};

type Course = {
  id: number;
  title: string;
};

export default function InstituteBundlesPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  const loadBundles = () => {
    setLoading(true);
    api
      .get("/bundle/list")
      .then((res) => setBundles(res.data.bundles || []))
      .catch(() => setBundles([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBundles();
    api
      .get("/course/list")
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => setCourses([]));
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(price);
    if (!name.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Name and a positive price are required.");
      return;
    }
    if (selectedCourseIds.length === 0) {
      toast.error("Select at least one course for the bundle.");
      return;
    }
    setSaving(true);
    api
      .post("/bundle/create", {
        name: name.trim(),
        description: description.trim() || null,
        price: priceNum,
        course_ids: selectedCourseIds.map((id) => Number(id)),
      })
      .then(() => {
        toast.success("Bundle created");
        setName("");
        setDescription("");
        setPrice("");
        setSelectedCourseIds([]);
        loadBundles();
      })
      .catch((err) =>
        toast.error(
          err.response?.data?.message || "Failed to create bundle"
        )
      )
      .finally(() => setSaving(false));
  };

  const toggleActive = (bundle: Bundle) => {
    api
      .put(`/bundle/${bundle.id}`, {
        is_active: !bundle.is_active,
      })
      .then(() => {
        toast.success(
          !bundle.is_active ? "Bundle activated" : "Bundle deactivated"
        );
        loadBundles();
      })
      .catch((err) =>
        toast.error(err.response?.data?.message || "Failed to update bundle")
      );
  };

  const handleDelete = (bundle: Bundle) => {
    if (
      !window.confirm(
        `Delete bundle "${bundle.name}"? This will not remove enrollments but will remove the bundle configuration.`
      )
    )
      return;
    api
      .delete(`/bundle/${bundle.id}`)
      .then(() => {
        toast.success("Bundle deleted");
        loadBundles();
      })
      .catch(() => toast.error("Failed to delete bundle"));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bundles</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Create course bundles that students can purchase as a package.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create bundle</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Full-stack Web Bundle"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Price (NPR)</label>
                <Input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 8000"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description of what this bundle includes"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Courses in bundle</label>
              <div className="flex flex-wrap gap-2">
                {courses.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No courses available. Create courses first.
                  </p>
                ) : (
                  courses.map((course) => {
                    const selected = selectedCourseIds.includes(
                      String(course.id)
                    );
                    return (
                      <button
                        key={course.id}
                        type="button"
                        className={`px-2 py-1 rounded-full text-xs border transition-colors ${
                          selected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-muted-foreground border-border hover:bg-muted"
                        }`}
                        onClick={() =>
                          setSelectedCourseIds((prev) =>
                            prev.includes(String(course.id))
                              ? prev.filter((id) => id !== String(course.id))
                              : [...prev, String(course.id)]
                          )
                        }
                      >
                        {course.title}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Create bundle"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading bundles...</p>
        </div>
      ) : bundles.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">No bundles yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bundles.map((b) => (
            <Card key={b.id} className="overflow-hidden">
              <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base font-medium">
                  {b.name}
                </CardTitle>
                <Select
                  value={b.is_active ? "active" : "inactive"}
                  onValueChange={() => toggleActive(b)}
                >
                  <SelectTrigger className="h-7 w-[110px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm font-medium">
                  NPR {Number(b.price).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {b.course_ids?.length ?? 0} courses
                </p>
                {b.description && (
                  <p className="text-xs text-muted-foreground line-clamp-3">
                    {b.description}
                  </p>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  className="mt-2"
                  onClick={() => handleDelete(b)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
