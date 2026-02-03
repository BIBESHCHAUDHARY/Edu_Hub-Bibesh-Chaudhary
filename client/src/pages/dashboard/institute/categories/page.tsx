import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InstituteCategoriesPage() {
  const [categories, setCategories] = useState<Array<{ id: number; name: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/category/list").then((res) => setCategories(res.data.categories || [])).catch(() => setCategories([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Categories</h1>
      {loading ? <p>Loading...</p> : categories.length === 0 ? <p className="text-muted-foreground">No categories yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((c) => (
            <Card key={c.id}>
              <CardHeader className="font-semibold">{c.name}</CardHeader>
              <CardContent><p className="text-sm text-muted-foreground">{c.slug}</p></CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
