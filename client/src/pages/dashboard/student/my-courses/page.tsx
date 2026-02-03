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
    api.get("/enrollment/my").then((res) => setEnrollments(res.data.enrollments || [])).catch(() => setEnrollments([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">My Courses</h1>
      {loading ? <p>Loading...</p> : enrollments.length === 0 ? <p className="text-muted-foreground">No enrollments yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <Card key={e.id}>
              <CardHeader className="text-lg font-semibold">{e.title}</CardHeader>
              <CardContent>
                <p className="text-sm">{e.institute_name}</p>
                <p className="text-sm">Progress: {e.progress_percent}%</p>
                {e.certificate_url && <a href={e.certificate_url} className="text-sm text-primary">Download Certificate</a>}
                <Button asChild className="mt-2"><Link to={`/dashboard/student/courses/${e.course_id}`}>Continue</Link></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
