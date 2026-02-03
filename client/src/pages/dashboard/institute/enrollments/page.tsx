import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

export default function InstituteEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Array<{ id: number; student_name: string; course_title: string; enrolled_at: string; progress_percent: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/enrollment/institute").then((res) => setEnrollments(res.data.enrollments || [])).catch(() => setEnrollments([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Enrollments</h1>
      {loading ? <p>Loading...</p> : enrollments.length === 0 ? <p className="text-muted-foreground">No enrollments yet.</p> : (
        enrollments.map((e) => (
          <Card key={e.id}>
            <CardContent className="pt-4">
              <p className="font-medium">{e.student_name}</p>
              <p className="text-sm text-muted-foreground">{e.course_title}</p>
              <p className="text-sm">Progress: {e.progress_percent}%</p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
