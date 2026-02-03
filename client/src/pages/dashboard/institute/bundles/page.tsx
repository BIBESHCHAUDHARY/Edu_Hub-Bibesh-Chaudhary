import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InstituteBundlesPage() {
  const [bundles, setBundles] = useState<Array<{ id: number; name: string; price: number; course_ids: number[] }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/bundle/list").then((res) => setBundles(res.data.bundles || [])).catch(() => setBundles([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Bundles</h1>
      {loading ? <p>Loading...</p> : bundles.length === 0 ? <p className="text-muted-foreground">No bundles yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {bundles.map((b) => (
            <Card key={b.id}>
              <CardHeader className="font-semibold">{b.name}</CardHeader>
              <CardContent>
                <p className="text-sm">NPR {b.price}</p>
                <p className="text-sm">{b.course_ids?.length ?? 0} courses</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
