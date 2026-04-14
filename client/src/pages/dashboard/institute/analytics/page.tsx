import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, BookOpen, GraduationCap } from "lucide-react";

export default function InstituteAnalyticsPage() {
  const [stats, setStats] = useState<{
    totalRevenue: number;
    totalEnrollments: number;
    totalCourses: number;
    totalInstructors: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/institute")
      .then((res) => setStats(res.data))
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
      title: "Revenue",
      value: `NPR ${Number(stats.totalRevenue).toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-600",
    },
    {
      title: "Enrollments",
      value: stats.totalEnrollments,
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Courses",
      value: stats.totalCourses,
      icon: BookOpen,
      color: "text-violet-600",
    },
    {
      title: "Instructors",
      value: stats.totalInstructors,
      icon: GraduationCap,
      color: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Key metrics for your institute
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
    </div>
  );
}
