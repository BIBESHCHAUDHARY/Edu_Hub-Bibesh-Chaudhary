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
  Clock,
  FileText,
  BarChart3,
  User
} from "lucide-react";

const InstructorDashboardPage = () => {
  // Mock data - in a real app, this would come from API
  const stats = [
    {
      title: "Total Courses",
      value: "12",
      change: "+2",
      trend: "up",
      icon: BookOpen,
      color: "text-blue-600"
    },
    {
      title: "Total Students",
      value: "1,847",
      change: "+15%",
      trend: "up",
      icon: Users,
      color: "text-green-600"
    },
    {
      title: "Total Revenue",
      value: "$8,432",
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "text-yellow-600"
    },
    {
      title: "Average Rating",
      value: "4.8",
      change: "+0.2",
      trend: "up",
      icon: Star,
      color: "text-purple-600"
    }
  ];

  const myCourses = [
    {
      id: 1,
      title: "Advanced React Development",
      students: 234,
      rating: 4.9,
      revenue: 3450,
      status: "published",
      lastUpdated: "2 days ago"
    },
    {
      id: 2,
      title: "JavaScript Fundamentals",
      students: 456,
      rating: 4.7,
      revenue: 2890,
      status: "published",
      lastUpdated: "1 week ago"
    },
    {
      id: 3,
      title: "Node.js Backend Development",
      students: 123,
      rating: 4.8,
      revenue: 1670,
      status: "draft",
      lastUpdated: "3 days ago"
    }
  ];

  const recentActivity = [
    { action: "New student enrolled in React course", time: "2 hours ago", type: "enrollment" },
    { action: "Received 5-star review", time: "4 hours ago", type: "review" },
    { action: "Course revenue milestone reached", time: "1 day ago", type: "revenue" },
    { action: "Discussion post in JavaScript course", time: "2 days ago", type: "discussion" },
  ];

  const upcomingTasks = [
    { task: "Grade React assignments", course: "Advanced React", due: "Today", priority: "high" },
    { task: "Respond to student questions", course: "JavaScript Fundamentals", due: "Tomorrow", priority: "medium" },
    { task: "Update course content", course: "Node.js Backend", due: "In 3 days", priority: "low" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Instructor Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your courses, track student progress, and grow your teaching career.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <User className="h-4 w-4 mr-2" />
            My Profile
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Course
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
        {/* My Courses */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>My Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myCourses.map((course) => (
                <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium">{course.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {course.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{course.students} students</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{course.rating}</span>
                      </div>
                      <span>${course.revenue}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Updated {course.lastUpdated}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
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
              {recentActivity.map((activity, index) => (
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
                    activity.type === 'enrollment' ? 'bg-blue-500' :
                    activity.type === 'review' ? 'bg-yellow-500' :
                    activity.type === 'revenue' ? 'bg-green-500' : 'bg-purple-500'
                  }`} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks & Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingTasks.map((task, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{task.task}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {task.due}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{task.course}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <Button className="h-16 flex-col gap-2" variant="outline">
                <FileText className="h-5 w-5" />
                Grade Assignments
              </Button>
              <Button className="h-16 flex-col gap-2" variant="outline">
                <MessageSquare className="h-5 w-5" />
                Answer Questions
              </Button>
              <Button className="h-16 flex-col gap-2" variant="outline">
                <BarChart3 className="h-5 w-5" />
                View Analytics
              </Button>
              <Button className="h-16 flex-col gap-2" variant="outline">
                <Clock className="h-5 w-5" />
                Schedule Live Session
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-blue-600">+23</div>
              <p className="text-sm text-muted-foreground">New Enrollments</p>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-green-600">$1,234</div>
              <p className="text-sm text-muted-foreground">Revenue This Month</p>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold text-purple-600">4.8</div>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstructorDashboardPage;

