import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Eye,
  Settings
} from "lucide-react";

const AdminDashboardPage = () => {
  // Mock data - in a real app, this would come from API
  const stats = [
    {
      title: "Total Institutes",
      value: "24",
      change: "+12%",
      trend: "up",
      icon: Building2,
      color: "text-blue-600"
    },
    {
      title: "Total Instructors",
      value: "156",
      change: "+8%",
      trend: "up",
      icon: Users,
      color: "text-green-600"
    },
    {
      title: "Total Courses",
      value: "342",
      change: "+15%",
      trend: "up",
      icon: BookOpen,
      color: "text-purple-600"
    },
    {
      title: "Total Revenue",
      value: "$45,231",
      change: "+23%",
      trend: "up",
      icon: DollarSign,
      color: "text-yellow-600"
    }
  ];

  const recentActivities = [
    { action: "New institute registered", time: "2 hours ago", type: "institute" },
    { action: "Course published by Dr. Smith", time: "4 hours ago", type: "course" },
    { action: "Payment processed", time: "6 hours ago", type: "payment" },
    { action: "New instructor onboarded", time: "1 day ago", type: "instructor" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your platform.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Eye className="h-4 w-4 mr-2" />
            View Reports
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
              <Button className="h-20 flex-col gap-2" variant="outline">
                <Plus className="h-6 w-6" />
                Add New Institute
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline">
                <Users className="h-6 w-6" />
                Manage Instructors
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline">
                <BookOpen className="h-6 w-6" />
                Review Courses
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline">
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
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.action}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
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
          </CardContent>
        </Card>
      </div>

      {/* Platform Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Platform Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Server Status</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                  <span className="text-xs text-green-600">Online</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Database</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                  <span className="text-xs text-green-600">Healthy</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">API Response Time</span>
                <span className="text-xs text-muted-foreground">245ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active Users</span>
                <span className="text-xs text-muted-foreground">1,234</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Performing Institutes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Tech University", courses: 45, students: 1200 },
                { name: "Business Academy", courses: 32, students: 890 },
                { name: "Medical Institute", courses: 28, students: 756 },
              ].map((institute, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{institute.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {institute.courses} courses • {institute.students} students
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    #{index + 1}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

