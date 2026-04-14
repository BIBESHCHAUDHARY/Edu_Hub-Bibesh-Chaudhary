import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

export default function InstituteEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<
    Array<{
      id: number;
      student_name: string;
      course_title: string;
      enrolled_at: string;
      progress_percent: number;
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/enrollment/institute")
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Enrollments</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          View all student enrollments across your courses
        </p>
      </div>
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading enrollments...
          </p>
        </div>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="font-medium text-muted-foreground">
              No enrollments yet
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Enrollments will appear here when students join your courses.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <Card key={e.id}>
              <CardContent className="pt-5">
                <p className="font-medium">{e.student_name}</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {e.course_title}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${e.progress_percent}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {e.progress_percent}%
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
