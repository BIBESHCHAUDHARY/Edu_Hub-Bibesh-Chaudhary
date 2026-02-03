import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InstituteReportsPage() {
  const [stats, setStats] = useState<{ totalRevenue: number; totalEnrollments: number; totalCourses: number; totalInstructors: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/institute")
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!stats) return <div className="p-4">Could not load reports.</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Reports</h1>
      <p className="text-sm text-muted-foreground">Institute performance summary</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="text-sm">Total Revenue</CardHeader>
          <CardContent className="text-2xl font-bold">NPR {stats.totalRevenue.toFixed(0)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="text-sm">Enrollments</CardHeader>
          <CardContent className="text-2xl font-bold">{stats.totalEnrollments}</CardContent>
        </Card>
        <Card>
          <CardHeader className="text-sm">Courses</CardHeader>
          <CardContent className="text-2xl font-bold">{stats.totalCourses}</CardContent>
        </Card>
        <Card>
          <CardHeader className="text-sm">Instructors</CardHeader>
          <CardContent className="text-2xl font-bold">{stats.totalInstructors}</CardContent>
        </Card>
      </div>
    </div>
  );
}
