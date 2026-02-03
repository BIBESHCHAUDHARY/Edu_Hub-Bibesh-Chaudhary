import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Array<{ id: number; name: string; slug: string }>>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/category/global").then((r) => setCategories(r.data.categories || [])).catch(() => setCategories([])).finally(() => setLoading(false));
  }, []);

  const handleCreate = () => {
    if (!name.trim()) return;
    api.post("/category/global", { name: name.trim() }).then((r) => {
      setCategories((p) => [...p, r.data.category]);
      setName("");
      toast.success("Created");
    }).catch(() => toast.error("Failed"));
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Global Categories</h1>
      <div className="flex gap-2">
        <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={handleCreate}>Create</Button>
      </div>
      {loading && <p>Loading...</p>}
      {!loading && categories.map((c) => (
        <Card key={c.id}>
          <CardHeader className="font-semibold">{c.name}</CardHeader>
          <CardContent className="text-sm text-muted-foreground">{c.slug}</CardContent>
        </Card>
      ))}
    </div>
  );
}
