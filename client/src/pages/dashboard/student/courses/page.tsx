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

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    api
      .get(`/course/discover?${params}`)
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Browse Courses</h1>
        <p className="text-sm text-muted-foreground">Search and discover courses</p>
      </div>
      <div className="flex gap-4">
        <Input
          placeholder="Search by course name, institute..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button>Search</Button>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Card key={c.id}>
              <CardHeader className="text-lg font-semibold">{c.title}</CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
                <p className="text-sm">{c.institute_name}</p>
                <p className="font-medium mt-2">NPR {c.price ?? 0}</p>
                <Button asChild className="mt-2">
                  <Link to={`/dashboard/student/courses/${c.id}`}>View & Enroll</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
