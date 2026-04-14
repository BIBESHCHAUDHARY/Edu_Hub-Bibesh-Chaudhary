import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";
import { toast } from "sonner";

type Bundle = {
  id: number;
  name: string;
  description?: string;
  price: number;
  course_ids: number[];
  institute_name: string;
};

export default function StudentBundlesPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [payProvider, setPayProvider] = useState<"khalti" | "esewa" | null>(null);

  useEffect(() => {
    api
      .get("/bundle/public")
      .then((res) => setBundles(res.data.bundles || []))
      .catch(() => setBundles([]))
      .finally(() => setLoading(false));
  }, []);

  const handlePayWithKhalti = (bundleId: number) => {
    setPayingId(bundleId);
    setPayProvider("khalti");
    api
      .post("/payment/khalti/bundle/initiate", { bundle_id: bundleId })
      .then((res) => {
        const url = res.data?.payment_url;
        if (url) window.location.href = url;
        else {
          toast.error("Could not start payment");
          setPayingId(null);
          setPayProvider(null);
        }
      })
      .catch((err) => {
        const msg =
          err.response?.data?.message || "Could not start bundle payment";
        toast.error(msg);
        setPayingId(null);
        setPayProvider(null);
      });
  };

  const handlePayWithEsewa = (bundleId: number) => {
    setPayingId(bundleId);
    setPayProvider("esewa");
    api
      .post("/payment/esewa/bundle/initiate", { bundle_id: bundleId })
      .then((res) => {
        const formUrl = res.data?.esewa_form_url;
        const formData = res.data?.form_data;
        if (!formUrl || !formData) {
          toast.error("Could not start payment");
          setPayingId(null);
          setPayProvider(null);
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
        const msg =
          err.response?.data?.message || "Could not start bundle payment";
        toast.error(msg);
        setPayingId(null);
        setPayProvider(null);
      });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Course Bundles</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Purchase bundles to access multiple courses together.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading bundles...</p>
        </div>
      ) : bundles.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="h-10 w-10 text-muted-foreground/60 mb-2" />
            <p className="text-sm text-muted-foreground">
              No bundles available right now.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bundles.map((b) => (
            <Card key={b.id} className="overflow-hidden flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">
                  {b.name}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {b.institute_name}
                </p>
              </CardHeader>
              <CardContent className="flex-1 space-y-2">
                <p className="text-sm font-medium">
                  NPR {Number(b.price).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {b.course_ids?.length ?? 0} courses included
                </p>
                {b.description && (
                  <p className="text-xs text-muted-foreground line-clamp-3">
                    {b.description}
                  </p>
                )}
                <div className="pt-2 flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handlePayWithKhalti(b.id)}
                    disabled={payingId === b.id}
                  >
                    {payingId === b.id && payProvider === "khalti"
                      ? "Redirecting..."
                      : "Khalti"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handlePayWithEsewa(b.id)}
                    disabled={payingId === b.id}
                  >
                    {payingId === b.id && payProvider === "esewa"
                      ? "Redirecting..."
                      : "eSewa"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

