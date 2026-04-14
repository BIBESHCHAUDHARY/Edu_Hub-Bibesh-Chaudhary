import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Tag } from "lucide-react";

type TagType = {
  id: number;
  name: string;
  created_at: string;
};

export default function AdminTagsPage() {
  const [tags, setTags] = useState<TagType[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadTags = () => {
    setLoading(true);
    api
      .get("/tag/list")
      .then((r) => setTags(r.data.tags || []))
      .catch(() => setTags([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTags();
  }, []);

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCreating(true);
    api
      .post("/tag/create", { name: trimmed })
      .then((r) => {
        setTags((prev) => [...prev, r.data.tag]);
        setName("");
        toast.success("Tag created");
      })
      .catch((err) => {
        const msg =
          err.response?.data?.message || "Failed to create tag (maybe duplicate)";
        toast.error(msg);
      })
      .finally(() => setCreating(false));
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Delete this tag? It will be removed from all courses.")) {
      return;
    }
    api
      .delete(`/tag/${id}`)
      .then(() => {
        toast.success("Tag deleted");
        setTags((prev) => prev.filter((t) => t.id !== id));
      })
      .catch((err) => {
        const msg = err.response?.data?.message || "Failed to delete tag";
        toast.error(msg);
      });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Global Tags</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Create and manage tags that can be attached to courses
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add tag</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Tag name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="max-w-xs"
            />
            <Button onClick={handleCreate} disabled={!name.trim() || creating}>
              {creating ? "Creating..." : "Create"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading tags...</p>
        </div>
      ) : tags.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Tag className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">
              No tags yet. Create one above.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tags.map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base font-medium">
                  {t.name}
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(t.id)}
                >
                  Delete
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Created: {new Date(t.created_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

