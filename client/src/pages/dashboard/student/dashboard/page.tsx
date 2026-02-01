import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  PlayCircle,
  CheckCircle,
  Clock,
  Star,
  Trophy,
  Search,
  Calendar,
  MessageSquare,
  Bell
} from "lucide-react";

const StudentDashboardPage = () => {
  // Mock data - in a real app, this would come from API
  const enrolledCourses = [
    {
      id: 1,
      title: "Advanced React Development",
      instructor: "Dr. Sarah Johnson",
      progress: 75,
      totalLessons: 24,
      completedLessons: 18,
      rating: 4.8,
      nextLesson: "State Management with Redux",
      image: "/course-react.jpg"
    },
    {
      id: 2,
      title: "Data Science Fundamentals",
      instructor: "Prof. Michael Chen",
      progress: 45,
      totalLessons: 32,
      completedLessons: 14,
      rating: 4.9,
      nextLesson: "Introduction to Machine Learning",
      image: "/course-data.jpg"
    },
    {
      id: 3,
      title: "UI/UX Design Principles",
      instructor: "Emma Rodriguez",
      progress: 90,
      totalLessons: 20,
      completedLessons: 18,
      rating: 4.7,
      nextLesson: "Final Project Review",
      image: "/course-design.jpg"
    }
  ];

  const upcomingDeadlines = [
    { course: "Advanced React", task: "Assignment 3", dueDate: "Tomorrow", priority: "high" },
    { course: "Data Science", task: "Quiz 2", dueDate: "In 3 days", priority: "medium" },
    { course: "UI/UX Design", task: "Project Submission", dueDate: "In 1 week", priority: "low" },
  ];

  const achievements = [
    { title: "First Course Completed", description: "Completed your first course!", date: "2 weeks ago", icon: Trophy },
    { title: "Week Streak", description: "7 days learning streak", date: "1 week ago", icon: Star },
    { title: "Top Performer", description: "Scored 95% in React quiz", date: "3 days ago", icon: CheckCircle },
  ];

  const stats = [
    {
      title: "Courses Enrolled",
      value: "8",
      icon: BookOpen,
      color: "text-blue-600"
    },
    {
      title: "Courses Completed",
      value: "3",
      icon: CheckCircle,
      color: "text-green-600"
    },
    {
      title: "Hours Learned",
      value: "47",
      icon: Clock,
      color: "text-purple-600"
    },
    {
      title: "Certificates Earned",
      value: "3",
      icon: Trophy,
      color: "text-yellow-600"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-muted-foreground">
            Continue your learning journey and track your progress.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Search className="h-4 w-4 mr-2" />
            Browse Courses
          </Button>
          <Button>
            <Bell className="h-4 w-4 mr-2" />
            Notifications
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
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Continue Learning */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {enrolledCourses.map((course) => (
                <div key={course.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-8 w-8 text-gray-500" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="text-sm font-medium">{course.title}</h4>
                    <p className="text-xs text-muted-foreground">by {course.instructor}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground">{course.progress}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Next: {course.nextLesson}
                    </p>
                  </div>
                  <Button size="sm">
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Continue
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingDeadlines.map((deadline, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{deadline.course}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      deadline.priority === 'high' ? 'bg-red-100 text-red-800' :
                      deadline.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {deadline.dueDate}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{deadline.task}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements & Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="p-2 bg-yellow-100 rounded-full">
                    <achievement.icon className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium">{achievement.title}</h4>
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    <p className="text-xs text-muted-foreground">{achievement.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Learning Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">This Week</span>
                <span className="text-sm text-muted-foreground">12 hours</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">This Month</span>
                <span className="text-sm text-muted-foreground">47 hours</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Courses in Progress</span>
                <span className="text-sm text-muted-foreground">5</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Rating</span>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm text-muted-foreground">4.8</span>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <Button variant="outline" className="w-full">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Discussion Forums
                </Button>
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Study Time
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboardPage;

