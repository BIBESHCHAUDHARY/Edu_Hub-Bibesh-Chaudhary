import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Discussions</h1>
      <p className="text-sm text-muted-foreground">Select a course to view discussions</p>
      {loading ? (
        <p>Loading...</p>
      ) : courses.length === 0 ? (
        <p className="text-muted-foreground">No courses assigned.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <Card key={c.id} className="cursor-pointer hover:border-primary">
              <CardHeader className="font-semibold">{c.title}</CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{c.institute_name}</p>
                <p className="text-sm text-primary mt-2">View discussions →</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
