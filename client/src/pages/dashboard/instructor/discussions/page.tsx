import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

interface Course {
  id: number;
  title: string;
  institute_name: string;
}

export default function InstructorDiscussionsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/instructor/my-courses")
      .then((res) => setCourses(res.data.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Discussions</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Select a course to view discussions
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">No courses assigned. Discussions will appear when you have courses.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Card
              key={c.id}
              className="overflow-hidden hover:border-primary transition-colors"
            >
              <Link to={`/dashboard/instructor/discussions/${c.id}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">
                    {c.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {c.institute_name}
                  </p>
                  <p className="text-sm text-primary mt-2 font-medium">
                    View Q&A →
                  </p>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
