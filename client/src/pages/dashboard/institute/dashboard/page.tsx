import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Eye,
  Settings,
  UserCheck,
  Star,
  Calendar
} from "lucide-react";
import { api } from "@/lib/api";

interface InstituteAnalytics {
  totalRevenue: number;
  totalEnrollments: number;
  totalCourses: number;
  totalInstructors: number;
  recentEnrollments: Array<{
    student: string;
    course: string;
    time: string;
  }>;
  topCourses: Array<{
    name: string;
    students: number;
    rating: number;
    revenue: number;
  }>;
}

const InstituteDashboardPage = () => {
  const [analytics, setAnalytics] = useState<InstituteAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/institute")
      .then((res) => setAnalytics(res.data))
      .catch((err) => {
        console.error(err);
        setAnalytics(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Instructors",
      value: analytics.totalInstructors.toString(),
      change: "+2",
      trend: "up",
      icon: Users,
      color: "text-blue-600"
    },
    {
      title: "Active Courses",
      value: analytics.totalCourses.toString(),
      change: "+5",
      trend: "up",
      icon: BookOpen,
      color: "text-green-600"
    },
    {
      title: "Total Students",
      value: analytics.totalEnrollments.toString(),
      change: "+18%",
      trend: "up",
      icon: UserCheck,
      color: "text-purple-600"
    },
    {
      title: "Monthly Revenue",
      value: `NPR ${analytics.totalRevenue.toLocaleString()}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "text-yellow-600"
    }
  ];

  const topCourses = analytics.topCourses;
  const recentEnrollments = analytics.recentEnrollments;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Institute Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your institute's courses, instructors, and students.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Institute Settings
          </Button>
          <Button>
            <Eye className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                <span className={stat.trend === "up" ? "text-green-500" : "text-red-500"}>
                  {stat.change}
                </span>
                <span className="ml-1">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Quick Actions */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Button
                className="h-20 flex-col gap-2"
                variant="outline"
                onClick={() => window.location.href = '/dashboard/institute/instructors'}
              >
                <Plus className="h-6 w-6" />
                Add New Instructor
              </Button>
              <Button
                className="h-20 flex-col gap-2"
                variant="outline"
                onClick={() => window.location.href = '/dashboard/institute/courses'}
              >
                <BookOpen className="h-6 w-6" />
                Manage Courses
              </Button>
              <Button
                className="h-20 flex-col gap-2"
                variant="outline"
                onClick={() => window.location.href = '/dashboard/institute/analytics'}
              >
                <Eye className="h-6 w-6" />
                View Analytics
              </Button>
              <Button
                className="h-20 flex-col gap-2"
                variant="outline"
                onClick={() => window.location.href = '/dashboard/institute/revenue'}
              >
                <DollarSign className="h-6 w-6" />
                View Revenue
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Enrollments */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Enrollments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentEnrollments.map((enrollment, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {enrollment.student}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Enrolled in {enrollment.course}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {enrollment.time}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Performance & Institute Goals */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCourses.map((course, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{course.name}</h4>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">{course.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{course.students} students</span>
                    <span>${course.revenue}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Institute Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Monthly Enrollment Target</span>
                  <span className="text-sm text-muted-foreground">75%</span>
                </div>
                <p className="text-xs text-muted-foreground">234 / 300 students</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Course Completion Rate</span>
                  <span className="text-sm text-muted-foreground">68%</span>
                </div>
                <p className="text-xs text-muted-foreground">Target: 80%</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Revenue Goal</span>
                  <span className="text-sm text-muted-foreground">85%</span>
                </div>
                <p className="text-xs text-muted-foreground">$12,345 / $15,000</p>
              </div>

              <div className="pt-4">
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  View Detailed Goals
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InstituteDashboardPage;
