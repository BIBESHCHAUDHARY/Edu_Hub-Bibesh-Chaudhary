import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InstructorAnalyticsPage() {
  const [stats, setStats] = useState<{ totalEnrollments: number; averageRating: number; totalReviews: number; totalCourses: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/instructor/analytics").then((res) => setStats(res.data)).catch(() => setStats(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!stats) return <div className="p-4">Could not load analytics.</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="text-sm">Total Courses</CardHeader><CardContent className="text-2xl font-bold">{stats.totalCourses}</CardContent></Card>
        <Card><CardHeader className="text-sm">Total Enrollments</CardHeader><CardContent className="text-2xl font-bold">{stats.totalEnrollments}</CardContent></Card>
        <Card><CardHeader className="text-sm">Average Rating</CardHeader><CardContent className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</CardContent></Card>
        <Card><CardHeader className="text-sm">Total Reviews</CardHeader><CardContent className="text-2xl font-bold">{stats.totalReviews}</CardContent></Card>
      </div>
    </div>
  );
}
