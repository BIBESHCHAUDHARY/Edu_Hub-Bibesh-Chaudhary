import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  BookOpen,
  DollarSign,
  Plus,
  UserCheck,
  GraduationCap
} from "lucide-react";
import { api } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface Analytics {
  totalRevenue: number;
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
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/admin")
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
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  };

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
      title: "Total Institutes",
      value: analytics.totalInstitutes.toString(),
      icon: Building2,
      color: "text-blue-600"
    },
    {
      title: "Total Instructors",
      value: analytics.totalInstructors.toString(),
      icon: Users,
      color: "text-green-600"
    },
    {
      title: "Total Courses",
      value: analytics.totalCourses.toString(),
      icon: BookOpen,
      color: "text-purple-600"
    },
    {
      title: "Total Students",
      value: analytics.totalStudents.toString(),
      icon: GraduationCap,
      color: "text-orange-600"
    },
    {
      title: "Total Enrollments",
      value: analytics.totalEnrollments.toString(),
      icon: UserCheck,
      color: "text-indigo-600"
    },
    {
      title: "Total Revenue",
      value: `NPR ${analytics.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-yellow-600"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening with your platform.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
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
                onClick={() => navigate("/dashboard/admin/institutes/add")}
              >
                <Plus className="h-6 w-6" />
                Add New Institute
              </Button>
              <Button 
                className="h-20 flex-col gap-2" 
                variant="outline"
                onClick={() => navigate("/dashboard/admin/instructors")}
              >
                <Users className="h-6 w-6" />
                Manage Instructors
              </Button>
              <Button 
                className="h-20 flex-col gap-2" 
                variant="outline"
                onClick={() => navigate("/dashboard/admin/categories")}
              >
                <BookOpen className="h-6 w-6" />
                Manage Categories
              </Button>
              <Button 
                className="h-20 flex-col gap-2" 
                variant="outline"
                onClick={() => navigate("/dashboard/admin/payments")}
              >
                <DollarSign className="h-6 w-6" />
                View Payments
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.recentActivities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No recent activities
              </p>
            ) : (
              <div className="space-y-4">
                {analytics.recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {activity.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getTimeAgo(activity.time)}
                      </p>
                    </div>
                    <div className={`h-2 w-2 rounded-full ${
                      activity.type === 'institute' ? 'bg-blue-500' :
                      activity.type === 'course' ? 'bg-purple-500' :
                      activity.type === 'payment' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Institutes */}
      {analytics.topInstitutes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Institutes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.topInstitutes.map((institute, index) => (
                <div key={institute.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{institute.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {institute.courses} {institute.courses === 1 ? 'course' : 'courses'} • {institute.students} {institute.students === 1 ? 'student' : 'students'}
                    </p>
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">
                    #{index + 1}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboardPage;

