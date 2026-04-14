import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface Enrollment {
  id: number;
  course_id: number;
  title: string;
  institute_name: string;
  progress_percent: number;
  enrolled_at: string;
  certificate_url?: string;
}

export default function StudentMyCoursesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/enrollment/my")
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Courses</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your enrolled courses and progress
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading your courses...
          </p>
        </div>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="font-medium text-muted-foreground">
              No enrollments yet
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Browse courses and enroll to see them here.
            </p>
            <Button asChild className="mt-4">
              <Link to="/dashboard/student/courses">Browse courses</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <Card key={e.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <h3 className="text-base font-semibold leading-tight">
                  {e.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {e.institute_name}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${e.progress_percent}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground shrink-0">
                    {e.progress_percent}%
                  </span>
                </div>
                {e.certificate_url && (
                  <a
                    href={e.certificate_url}
                    className="text-sm text-primary hover:underline"
                  >
                    Download Certificate
                  </a>
                )}
                <Button asChild className="w-full mt-1" size="sm">
                  <Link to={`/dashboard/student/courses/${e.course_id}`}>
                    Continue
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
