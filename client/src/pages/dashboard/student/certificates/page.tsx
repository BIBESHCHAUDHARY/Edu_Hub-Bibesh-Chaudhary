import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Enrollment {
  id: number;
  course_id: number;
  title: string;
  institute_name: string;
  completed_at?: string;
  certificate_url?: string;
}

export default function StudentCertificatesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/enrollment/my")
      .then((res) => {
        const completed = (res.data.enrollments || []).filter((e: Enrollment) => e.certificate_url);
        setEnrollments(completed);
      })
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Certificates</h1>
        <p className="text-sm text-muted-foreground">Your earned certificates</p>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : enrollments.length === 0 ? (
        <p className="text-muted-foreground">No certificates yet. Complete courses to earn certificates!</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enrollments.map((e) => (
            <Card key={e.id}>
              <CardHeader className="font-semibold">{e.title}</CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{e.institute_name}</p>
                {e.completed_at && (
                  <p className="text-sm">Completed: {new Date(e.completed_at).toLocaleDateString()}</p>
                )}
                {e.certificate_url && (
                  <Button asChild className="mt-2">
                    <a href={e.certificate_url} target="_blank" rel="noreferrer">Download Certificate</a>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
