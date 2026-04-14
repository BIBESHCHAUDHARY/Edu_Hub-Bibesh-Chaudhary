import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface Course {
  id: number;
  title: string;
  description?: string;
  price?: number;
  institute_name: string;
  avg_rating: number;
  review_count: number;
}

interface Category {
  id: number;
  name: string;
}

interface Tag {
  id: number;
  name: string;
}

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedTagId, setSelectedTagId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/category/global")
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => setCategories([]));
    api
      .get("/tag/list")
      .then((res) => setTags(res.data.tags || []))
      .catch(() => setTags([]));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (selectedCategoryId) params.set("category_id", selectedCategoryId);
    if (selectedTagId) params.set("tag_id", selectedTagId);
    setLoading(true);
    api
      .get(`/course/discover?${params}`)
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, [search, selectedCategoryId, selectedTagId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Browse Courses</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Search and discover courses to enroll
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="student-course-search" className="text-xs text-muted-foreground">
            Search
          </label>
          <Input
            id="student-course-search"
            placeholder="Course name, institute..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="student-course-category" className="text-xs text-muted-foreground">
            Category
          </label>
          <select
            id="student-course-category"
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="flex h-9 w-full max-w-[220px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="student-course-tag" className="text-xs text-muted-foreground">
            Tag
          </label>
          <select
            id="student-course-tag"
            value={selectedTagId}
            onChange={(e) => setSelectedTagId(e.target.value)}
            className="flex h-9 w-full max-w-[220px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t.id} value={String(t.id)}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        {(search || selectedCategoryId || selectedTagId) && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mb-0.5"
            onClick={() => {
              setSearch("");
              setSelectedCategoryId("");
              setSelectedTagId("");
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="font-medium text-muted-foreground">
              No courses found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Try different keywords, category, or tag—or check back later.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Card
              key={c.id}
              className="overflow-hidden hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-2">
                <h3 className="text-base font-semibold leading-tight">
                  {c.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {c.institute_name}
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {c.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {c.description}
                  </p>
                )}
                <p className="font-medium">
                  NPR {Number(c.price ?? 0).toLocaleString()}
                </p>
                <Button asChild className="w-full mt-2" size="sm">
                  <Link to={`/dashboard/student/courses/${c.id}`}>
                    View & Enroll
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
