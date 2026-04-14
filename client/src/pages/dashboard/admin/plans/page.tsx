import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard } from "lucide-react";

const loadPlans = () =>
  api.get("/subscription/admin/plans").then((r) => r.data.plans || []);

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<
    Array<{
      id: number;
      name: string;
      slug: string;
      price: number;
      duration_days: number;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [createName, setCreateName] = useState("");
  const [createSlug, setCreateSlug] = useState("");
  const [createPrice, setCreatePrice] = useState("");
  const [createDays, setCreateDays] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    loadPlans()
      .then(setPlans)
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    const price = Number(createPrice);
    const duration_days = Number(createDays);
    if (!createName.trim() || !createSlug.trim() || Number.isNaN(price) || price < 0 || Number.isNaN(duration_days) || duration_days < 1) {
      setCreateError("Name, slug, price (≥ 0), and duration (≥ 1) required.");
      return;
    }
    setCreating(true);
    api
      .post("/subscription/admin/plans", {
        name: createName.trim(),
        slug: createSlug.trim().toLowerCase().replace(/\s+/g, "-"),
        price,
        duration_days,
      })
      .then(() => loadPlans().then(setPlans))
      .then(() => {
        setCreateName("");
        setCreateSlug("");
        setCreatePrice("");
        setCreateDays("");
      })
      .catch((err: { response?: { data?: { message?: string } } }) => {
        setCreateError(err.response?.data?.message || "Failed to create plan");
      })
      .finally(() => setCreating(false));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Subscription Plans
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage subscription and pricing for institutes (SaaS). Default: NPR 100 per month.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add plan</CardTitle>
          <p className="text-sm text-muted-foreground font-normal">
            Create a new subscription plan (e.g. NPR 100 per month).
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="plan-name">Name</Label>
              <Input
                id="plan-name"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                placeholder="Monthly"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-slug">Slug</Label>
              <Input
                id="plan-slug"
                value={createSlug}
                onChange={(e) => setCreateSlug(e.target.value)}
                placeholder="monthly"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-price">Price (NPR)</Label>
              <Input
                id="plan-price"
                type="number"
                min={0}
                step={1}
                value={createPrice}
                onChange={(e) => setCreatePrice(e.target.value)}
                placeholder="100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-days">Duration (days)</Label>
              <Input
                id="plan-days"
                type="number"
                min={1}
                value={createDays}
                onChange={(e) => setCreateDays(e.target.value)}
                placeholder="30"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex items-center gap-2">
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create plan"}
              </Button>
              {createError && (
                <span className="text-sm text-destructive">{createError}</span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            View institute subscriptions
          </CardTitle>
          <p className="text-sm text-muted-foreground font-normal">
            See which institutes are on which plan and their expiry dates.
          </p>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <a href="/dashboard/admin/plans/subscriptions">
              Open institute subscriptions
            </a>
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading plans...</p>
        </div>
      ) : plans.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CreditCard className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">
              No subscription plans configured.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">
                  {p.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  NPR {Number(p.price).toLocaleString()}
                  {p.duration_days === 30 ? " per month" : ` · ${p.duration_days} days`}
                </p>
                {p.slug && (
                  <p className="text-xs text-muted-foreground font-mono mt-1">
                    {p.slug}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
