import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, Star, MessageSquare } from "lucide-react";

type InstructorAnalytics = {
  totalCourses: number;
  totalEnrollments: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  myCourses: Array<{
    id: number;
    title: string;
    students: number;
    rating: number;
    revenue: number;
    status: string;
    lastUpdated: string;
  }>;
  recentActivity: Array<{
    action: string;
    time: string;
    type: string;
  }>;
};

export default function InstructorAnalyticsPage() {
  const [stats, setStats] = useState<InstructorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/instructor")
      .then((res) => setStats(res.data as InstructorAnalytics))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <Card className="max-w-md mx-auto mt-12">
        <CardContent className="pt-6 text-center">
          <p className="text-muted-foreground">Could not load analytics.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Please try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  const statCards = [
    {
      title: "Total Courses",
      value: stats.totalCourses,
      icon: BookOpen,
      color: "text-blue-600",
    },
    {
      title: "Total Enrollments",
      value: stats.totalEnrollments,
      icon: Users,
      color: "text-emerald-600",
    },
    {
      title: "Average Rating",
      value: stats.averageRating.toFixed(1),
      icon: Star,
      color: "text-amber-600",
    },
    {
      title: "Total Reviews",
      value: stats.totalReviews,
      icon: MessageSquare,
      color: "text-violet-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Your teaching metrics
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.title} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {s.title}
              </CardTitle>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Enrollment tracking per course */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">My courses & enrollments</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {stats.myCourses.length === 0 ? (
            <p className="text-sm text-muted-foreground p-4">
              You have not created any courses yet.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-2 text-left font-medium">Course</th>
                  <th className="px-4 py-2 text-left font-medium">
                    Enrollments
                  </th>
                  <th className="px-4 py-2 text-left font-medium">Rating</th>
                  <th className="px-4 py-2 text-left font-medium">Revenue</th>
                  <th className="px-4 py-2 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.myCourses.map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="px-4 py-2">
                      <div className="flex flex-col">
                        <span className="font-medium">{c.title}</span>
                        <span className="text-xs text-muted-foreground">
                          Last updated:{" "}
                          {new Date(c.lastUpdated).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2">{c.students}</td>
                    <td className="px-4 py-2">
                      {c.rating.toFixed(1)}
                    </td>
                    <td className="px-4 py-2">
                      NPR {c.revenue.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 capitalize text-xs text-muted-foreground">
                      {c.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
