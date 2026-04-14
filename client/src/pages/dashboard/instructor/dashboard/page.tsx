import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Eye,
  MessageSquare,
  Star,
  BarChart3,
  User,
} from "lucide-react";
import { api } from "@/lib/api";

interface InstructorAnalytics {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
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
}

const InstructorDashboardPage = () => {
  const [analytics, setAnalytics] = useState<InstructorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/instructor")
      .then((res) => setAnalytics(res.data))
      .catch((err) => {
        console.error(err);
        setAnalytics(null);
      })
      .finally(() => setLoading(false));
  }, []);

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
      title: "Total Courses",
      value: analytics.totalCourses.toString(),
      change: "+2",
      trend: "up",
      icon: BookOpen,
      color: "text-blue-600",
    },
    {
      title: "Total Students",
      value: analytics.totalStudents.toString(),
      change: "+15%",
      trend: "up",
      icon: Users,
      color: "text-green-600",
    },
    {
      title: "Total Revenue",
      value: `NPR ${analytics.totalRevenue.toLocaleString()}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "text-yellow-600",
    },
    {
      title: "Average Rating",
      value: analytics.averageRating.toFixed(1),
      change: "+0.2",
      trend: "up",
      icon: Star,
      color: "text-purple-600",
    },
  ];

  const myCourses = analytics.myCourses;
  const recentActivity = analytics.recentActivity;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Instructor Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage courses, track progress, and view earnings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/dashboard/instructor/profile">
              <User className="h-4 w-4 mr-2" />
              My Profile
            </Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard/instructor/courses">
              <Plus className="h-4 w-4 mr-2" />
              My Courses
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-destructive" />
                )}
                <span
                  className={
                    stat.trend === "up"
                      ? "text-emerald-500"
                      : "text-destructive"
                  }
                >
                  {stat.change}
                </span>
                <span className="ml-1">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">My Courses</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Courses you teach
            </p>
          </CardHeader>
          <CardContent>
            {myCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm text-muted-foreground">No courses yet.</p>
                <Button variant="outline" size="sm" className="mt-2" asChild>
                  <Link to="/dashboard/instructor/courses">Go to courses</Link>
                </Button>
              </div>
            ) : (
              <ul className="space-y-0 divide-y divide-border">
                {myCourses.map((course) => (
                  <li
                    key={course.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-medium truncate">
                          {course.title}
                        </h4>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                            course.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {course.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {course.students} students ·{" "}
                        <Star className="h-3 w-3 inline fill-amber-400 text-amber-400" />{" "}
                        {course.rating} · NPR{" "}
                        {Number(course.revenue).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/instructor/courses/${course.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Latest events
            </p>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No recent activity.
                </p>
              </div>
            ) : (
              <ul className="space-y-0 divide-y divide-border">
                {recentActivity.map((activity, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {activity.action}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        activity.type === "enrollment"
                          ? "bg-blue-500"
                          : activity.type === "review"
                          ? "bg-amber-500"
                          : activity.type === "revenue"
                          ? "bg-emerald-500"
                          : "bg-violet-500"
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <p className="text-sm text-muted-foreground font-normal">Shortcuts</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              asChild
            >
              <Link to="/dashboard/instructor/courses">
                <Plus className="h-5 w-5" />
                My Courses
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              asChild
            >
              <Link to="/dashboard/instructor/discussions">
                <MessageSquare className="h-5 w-5" />
                Discussions
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              asChild
            >
              <Link to="/dashboard/instructor/analytics">
                <BarChart3 className="h-5 w-5" />
                View Analytics
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              asChild
            >
              <Link to="/dashboard/instructor/earnings">
                <DollarSign className="h-5 w-5" />
                Earnings
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstructorDashboardPage;
