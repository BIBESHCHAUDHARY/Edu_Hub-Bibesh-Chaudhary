import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  UserCheck,
  Star,
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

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

interface SubscriptionStatus {
  is_active: boolean;
  plan_name: string | null;
  subscription_ends_at: string | null;
  code?: string;
}

interface Plan {
  id: number;
  name: string;
  slug: string;
  price: number;
  duration_days: number;
}

const InstituteDashboardPage = () => {
  const [subscription, setSubscription] = useState<SubscriptionStatus | null | undefined>(undefined);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [payLoading, setPayLoading] = useState<{ planId: number; provider: "khalti" | "esewa" } | null>(null);
  const [analytics, setAnalytics] = useState<InstituteAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/subscription/status")
      .then((res) => setSubscription(res.data))
      .catch(() => setSubscription(null));
  }, []);

  useEffect(() => {
    if (subscription !== undefined && subscription && !subscription.is_active) {
      api.get("/subscription/plans").then((r) => setPlans(r.data.plans || [])).catch(() => setPlans([]));
    }
  }, [subscription?.is_active]);

  useEffect(() => {
    if (subscription === undefined) return;
    if (!subscription || !subscription.is_active) {
      setLoading(false);
      return;
    }
    api
      .get("/analytics/institute")
      .then((res) => setAnalytics(res.data))
      .catch((err) => {
        if (err.response?.status === 403 && (err.response?.data?.code === "NO_SUBSCRIPTION" || err.response?.data?.code === "SUBSCRIPTION_EXPIRED")) {
          setSubscription((s) => (s ? { ...s, is_active: false } : s));
        }
        setAnalytics(null);
      })
      .finally(() => setLoading(false));
  }, [subscription]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  const handleSubscribeKhalti = (planId: number) => {
    setPayLoading({ planId, provider: "khalti" });
    api
      .post("/subscription/khalti/initiate", { plan_id: planId })
      .then((res) => {
        const url = res.data?.payment_url;
        if (url) window.location.href = url;
        else {
          toast.error("Could not start payment");
          setPayLoading(null);
        }
      })
      .catch((err) => {
        toast.error(err?.response?.data?.message || "Could not start payment");
        setPayLoading(null);
      });
  };

  const handleSubscribeEsewa = (planId: number) => {
    setPayLoading({ planId, provider: "esewa" });
    api
      .post("/subscription/esewa/initiate", { plan_id: planId })
      .then((res) => {
        const formUrl = res.data?.esewa_form_url;
        const formData = res.data?.form_data;
        if (!formUrl || !formData) {
          toast.error("Could not start payment");
          setPayLoading(null);
          return;
        }
        const form = document.createElement("form");
        form.method = "POST";
        form.action = formUrl;
        form.style.display = "none";
        Object.entries(formData).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = String(value);
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      })
      .catch((err) => {
        toast.error(err?.response?.data?.message || "Could not start payment");
        setPayLoading(null);
      });
  };

  if (subscription && !subscription.is_active) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Institute Dashboard</h1>
        <Card className="border-amber-500/50 bg-amber-500/5 max-w-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Subscription required</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              {subscription.subscription_ends_at
                ? "Your subscription has expired. Subscribe below to renew."
                : "Subscribe to a plan to use all institute features."}
            </p>
            {subscription.plan_name && subscription.subscription_ends_at && (
              <p className="text-sm text-muted-foreground">
                Previous plan: {subscription.plan_name} · Expired{" "}
                {new Date(subscription.subscription_ends_at).toLocaleDateString()}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {plans.length === 0 ? (
              <p className="text-sm text-muted-foreground">Loading plans...</p>
            ) : (
              plans.map((plan) => (
                <Card key={plan.id} className="flex flex-row items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium">{plan.name}</p>
                    <p className="text-sm text-muted-foreground">
                      NPR {Number(plan.price).toLocaleString()}
                      {plan.duration_days === 30 ? " per month" : ` · ${plan.duration_days} days`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleSubscribeKhalti(plan.id)}
                      disabled={payLoading !== null}
                    >
                      {payLoading?.planId === plan.id && payLoading?.provider === "khalti"
                        ? "Redirecting..."
                        : "Pay with Khalti"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSubscribeEsewa(plan.id)}
                      disabled={payLoading !== null}
                    >
                      {payLoading?.planId === plan.id && payLoading?.provider === "esewa"
                        ? "Redirecting..."
                        : "Pay with eSewa"}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </CardContent>
        </Card>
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
      title: "Total Instructors",
      value: analytics.totalInstructors.toString(),
      change: "+2",
      trend: "up",
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Active Courses",
      value: analytics.totalCourses.toString(),
      change: "+5",
      trend: "up",
      icon: BookOpen,
      color: "text-green-600",
    },
    {
      title: "Total Students",
      value: analytics.totalEnrollments.toString(),
      change: "+18%",
      trend: "up",
      icon: UserCheck,
      color: "text-purple-600",
    },
    {
      title: "Monthly Revenue",
      value: `NPR ${analytics.totalRevenue.toLocaleString()}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "text-yellow-600",
    },
  ];

  const topCourses = analytics.topCourses;
  const recentEnrollments = analytics.recentEnrollments;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Institute Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage courses, instructors, and enrollments
            {subscription?.plan_name && subscription?.subscription_ends_at && (
              <span className="ml-1">
                · Plan: {subscription.plan_name} (renews {new Date(subscription.subscription_ends_at).toLocaleDateString()})
              </span>
            )}
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/institute/analytics">
            <Eye className="h-4 w-4 mr-2" />
            View Analytics
          </Link>
        </Button>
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
                <Link to="/dashboard/institute/instructors/add">
                  <Plus className="h-5 w-5" />
                  Add New Instructor
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/institute/courses">
                  <BookOpen className="h-5 w-5" />
                  Manage Courses
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/institute/analytics">
                  <Eye className="h-5 w-5" />
                  View Analytics
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                asChild
              >
                <Link to="/dashboard/institute/revenue">
                  <DollarSign className="h-5 w-5" />
                  View Revenue
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Recent Enrollments</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              Latest student enrollments
            </p>
          </CardHeader>
          <CardContent>
            {recentEnrollments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No recent enrollments.
                </p>
              </div>
            ) : (
              <ul className="space-y-0 divide-y divide-border">
                {recentEnrollments.map((enrollment, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {enrollment.student}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Enrolled in {enrollment.course}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {enrollment.time}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {topCourses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Performing Courses</CardTitle>
            <p className="text-sm text-muted-foreground font-normal">
              By students and revenue
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-0 divide-y divide-border">
              {topCourses.map((course, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium truncate">
                        {course.name}
                      </h4>
                      <span className="flex items-center gap-0.5 text-xs text-muted-foreground shrink-0">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {course.rating}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {course.students} students · NPR{" "}
                      {Number(course.revenue).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InstituteDashboardPage;
