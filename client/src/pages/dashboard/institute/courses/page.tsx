import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PlusIcon } from "lucide-react";
import AddCourseForm from "./components/add-course-form";

interface Course {
  id: number;
  title: string;
  description?: string;
  price?: number;
  duration_hours?: number;
  max_students?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  instructor_id?: number | null;
  instructor_name?: string | null;
}

export default function InstituteCoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const fetchCourses = async () => {
    try {
      const response = await api.get("/course/list");
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleCourseCreated = (courseId?: number) => {
    setIsSheetOpen(false);
    fetchCourses();
    if (courseId) navigate(`/dashboard/institute/courses/${courseId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your institute&apos;s courses
          </p>
        </div>
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button>
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>Add New Course</SheetTitle>
            </SheetHeader>
            <div className="mt-2 h-[calc(100vh-8rem)] overflow-y-auto px-4">
              <AddCourseForm
                onSuccess={handleCourseCreated}
                onCancel={() => setIsSheetOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <p className="font-medium text-muted-foreground">No courses yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first course to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Link to={`/dashboard/institute/courses/${course.id}`}>
                    <h3 className="font-semibold text-lg leading-tight hover:text-primary">
                      {course.title}
                    </h3>
                  </Link>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      course.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {course.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {course.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                )}
                {course.instructor_id ? (
                  <p className="text-xs text-muted-foreground">
                    Created by instructor:{" "}
                    {course.instructor_name || "Unknown instructor"}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Created by institute
                  </p>
                )}
                <Link
                  to={`/dashboard/institute/courses/${course.id}`}
                  className="text-sm text-primary hover:underline"
                >
                  Add / manage photos & videos
                </Link>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Price:</span>
                  <span>NPR {course.price ?? 0}</span>
                </div>
                {course.duration_hours && (
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Duration:</span>
                    <span>{course.duration_hours} hours</span>
                  </div>
                )}
                {course.max_students && (
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Max Students:</span>
                    <span>{course.max_students}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
