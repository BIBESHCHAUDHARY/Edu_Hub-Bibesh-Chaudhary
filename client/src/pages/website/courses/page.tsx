import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, BookOpen, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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

function CourseCardSkeleton() {
  return (
    <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-shadow">
      <Skeleton className="aspect-video w-full rounded-none" />
      <CardHeader className="space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-9 w-24" />
      </CardFooter>
    </Card>
  );
}

export default function CoursesBrowsePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedTagId, setSelectedTagId] = useState<string>("");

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
    <>
      {/* Hero / Page header */}
      <section className="relative pt-28 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/15 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
            <BookOpen size={16} className="text-primary" />
            <span className="text-sm text-foreground/70 font-medium">
              Discover
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-balance">
            Browse{" "}
            <span className="bg-linear-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Courses
            </span>
          </h1>

          <p className="text-lg text-foreground/70 leading-relaxed text-balance max-w-2xl mx-auto">
            Explore courses from top institutes and instructors. Find the right
            fit for your learning goals.
          </p>

          {/* Search + Category filter */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-2xl mx-auto pt-4">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden
              />
              <Input
                placeholder="Search courses by title or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-11 rounded-full border-2 border-primary/20 focus:border-primary bg-background"
              />
            </div>
            <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start">
              <span className="text-xs text-muted-foreground">Category:</span>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="h-11 rounded-full border border-primary/20 bg-background px-3 text-sm"
              >
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted-foreground">Tag:</span>
              <select
                value={selectedTagId}
                onChange={(e) => setSelectedTagId(e.target.value)}
                className="h-11 rounded-full border border-primary/20 bg-background px-3 text-sm"
              >
                <option value="">All</option>
                {tags.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Course grid */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-full bg-muted p-6 mb-4">
                <BookOpen className="h-12 w-12 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No courses found
              </h2>
              <p className="text-muted-foreground max-w-sm mb-6">
                {search
                  ? "Try a different search term or browse without a filter."
                  : "There are no courses available at the moment. Check back later."}
              </p>
              {search && (
                <Button
                  variant="outline"
                  onClick={() => setSearch("")}
                  className="rounded-full"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <Card
                  key={c.id}
                  className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  {/* Image placeholder */}
                  <div className="aspect-video w-full bg-linear-to-br from-primary/15 via-accent/10 to-secondary/15 flex items-center justify-center">
                    <BookOpen className="h-14 w-14 text-primary/40" />
                  </div>
                  <CardHeader className="pb-2">
                    <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                      {c.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {c.institute_name}
                    </p>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-3">
                    {c.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {c.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-sm font-medium">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {Number(c.avg_rating ?? 0).toFixed(1)}
                        {c.review_count != null && c.review_count > 0 && (
                          <span className="text-muted-foreground font-normal">
                            ({c.review_count})
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-semibold text-primary">
                        NPR {c.price ?? 0}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Button
                      asChild
                      className="w-full rounded-full gap-2 bg-linear-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 text-primary-foreground font-semibold"
                    >
                      <Link to={`/dashboard/student/courses/${c.id}`}>
                        View course <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
