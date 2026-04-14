import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  BookOpen,
  DollarSign,
  Plus,
  UserCheck,
  GraduationCap,
} from "lucide-react";
import { api } from "@/lib/api";

interface Analytics {
  totalRevenue: number;
  courseRevenue?: number;
  subscriptionRevenue?: number;
  totalStudents: number;
  totalInstructors: number;
  totalInstitutes: number;
  totalCourses: number;
  totalEnrollments: number;
  recentActivities: Array<{
    type: string;
    title: string;
    time: string;
  }>;
  topInstitutes: Array<{
    id: number;
    name: string;
    courses: number;
    students: number;
  }>;
}

const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/admin")
      .then((res) => setAnalytics(res.data))
      .catch((err) => {
        console.error(err);
        setAnalytics(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card className="max-w-md mx-auto mt-12">
        <CardContent className="pt-6 text-center">
          <p className="text-muted-foreground">
            Failed to load dashboard data.
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Please refresh or try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  const stats = [
    {
      title: "Total Institutes",
      value: analytics.totalInstitutes.toString(),
      icon: Building2,
      color: "text-blue-600",
    },
    {
      title: "Total Instructors",
      value: analytics.totalInstructors.toString(),
      icon: Users,
      color: "text-green-600",
    },
    {
      title: "Total Courses",
      value: analytics.totalCourses.toString(),
      icon: BookOpen,
      color: "text-purple-600",
    },
    {
      title: "Total Students",
      value: analytics.totalStudents.toString(),
      icon: GraduationCap,
      color: "text-orange-600",
    },
    {
      title: "Total Enrollments",
      value: analytics.totalEnrollments.toString(),
      icon: UserCheck,
      color: "text-indigo-600",
    },
    {
      title: "Total Revenue",
      value: `NPR ${analytics.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-yellow-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Admin Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Overview of your platform. Manage institutes, instructors, and
          payments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {stat.value}
              </div>
              {stat.title === "Total Revenue" &&
                (analytics.courseRevenue != null || analytics.subscriptionRevenue != null) && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Course: NPR {Number(analytics.courseRevenue ?? 0).toLocaleString()} · Subscription: NPR{" "}
                    {Number(analytics.subscriptionRevenue ?? 0).toLocaleString()}
                  </p>
                )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Shortcuts to common tasks
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/admin/institutes/add">
                  <Plus className="h-5 w-5" />
                  Add New Institute
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/admin/instructors">
                  <Users className="h-5 w-5" />
                  Manage Instructors
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/admin/categories">
                  <BookOpen className="h-5 w-5" />
                  Manage Categories
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/admin/payments">
                  <DollarSign className="h-5 w-5" />
                  View Payments
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Latest platform events
            </p>
          </CardHeader>
          <CardContent>
            {analytics.recentActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No recent activity yet.
                </p>
              </div>
            ) : (
              <ul className="space-y-0 divide-y divide-border">
                {analytics.recentActivities.map((activity, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-medium truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getTimeAgo(activity.time)}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        activity.type === "institute"
                          ? "bg-blue-500"
                          : activity.type === "course"
                          ? "bg-purple-500"
                          : activity.type === "payment"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      aria-hidden
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {analytics.topInstitutes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Performing Institutes</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              By courses and students
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-0 divide-y divide-border">
              {analytics.topInstitutes.map((institute, index) => (
                <li
                  key={institute.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {institute.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {institute.courses} course
                      {institute.courses !== 1 ? "s" : ""} ·{" "}
                      {institute.students} student
                      {institute.students !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    #{index + 1}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboardPage;
