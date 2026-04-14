import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  Bell,
} from "lucide-react";
import { api } from "@/lib/api";

interface StudentAnalytics {
  coursesEnrolled: number;
  coursesCompleted: number;
  hoursLearned: number;
  certificatesEarned: number;
  enrolledCourses: Array<{
    id: number;
    title: string;
    instructor: string;
    progress: number;
    rating: number;
    enrolledAt: string;
  }>;
  upcomingDeadlines: Array<{
    course: string;
    task: string;
    dueDate: string;
  }>;
  achievements: Array<{
    title: string;
    date: string;
    type: string;
  }>;
}

const StudentDashboardPage = () => {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/student")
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
            Please refresh the page or try again later.
          </p>
        </CardContent>
      </Card>
    );
  }

  const enrolledCourses = analytics.enrolledCourses.map((course) => ({
    id: course.id,
    title: course.title,
    instructor: course.instructor || "Unknown Instructor",
    progress: course.progress,
    totalLessons: 20, // Mock data since we don't have this in analytics
    completedLessons: Math.round((course.progress * 20) / 100), // Estimate
    rating: course.rating,
    nextLesson: "Continue Learning", // Mock data
    image: "/course-placeholder.jpg",
  }));

  const upcomingDeadlines = analytics.upcomingDeadlines;
  const achievements = analytics.achievements.map((achievement) => ({
    title: achievement.title,
    description: achievement.title, // Using title as description
    date: achievement.date,
    icon: achievement.type === "course_completed" ? Trophy : Star,
  }));

  const stats = [
    {
      title: "Courses Enrolled",
      value: analytics.coursesEnrolled.toString(),
      icon: BookOpen,
      color: "text-blue-600",
    },
    {
      title: "Courses Completed",
      value: analytics.coursesCompleted.toString(),
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Hours Learned",
      value: analytics.hoursLearned.toString(),
      icon: Clock,
      color: "text-purple-600",
    },
    {
      title: "Certificates Earned",
      value: analytics.certificatesEarned.toString(),
      icon: Trophy,
      color: "text-yellow-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          My Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Continue your learning journey and track your progress.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/student/courses">
              <Search className="h-4 w-4 mr-2" />
              Browse Courses
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link to="/dashboard/student/notifications">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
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
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Continue Learning</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {enrolledCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-4 rounded-lg border border-border/60 bg-muted/30 p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <BookOpen className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="text-sm font-medium">{course.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      by {course.instructor}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {course.progress}%
                      </span>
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
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                      {deadline.dueDate}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {deadline.task}
                  </p>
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
                    <p className="text-xs text-muted-foreground">
                      {achievement.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {achievement.date}
                    </p>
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
