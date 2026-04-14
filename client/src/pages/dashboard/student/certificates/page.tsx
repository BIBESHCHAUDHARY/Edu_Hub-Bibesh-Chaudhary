import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download } from "lucide-react";

interface Enrollment {
  id: number;
  course_id: number;
  title: string;
  institute_name: string;
  completed_at?: string;
  certificate_url?: string;
}

export default function StudentCertificatesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  const fetchEnrollments = () => {
    api
      .get("/enrollment/my")
      .then((res) => {
        const completed = (res.data.enrollments || []).filter(
          (e: Enrollment) => e.completed_at != null
        );
        setEnrollments(completed);
      })
      .catch(() => setEnrollments([]));
  };

  useEffect(() => {
    api
      .get("/enrollment/my")
      .then((res) => {
        const completed = (res.data.enrollments || []).filter(
          (e: Enrollment) => e.completed_at != null
        );
        setEnrollments(completed);
      })
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = (e: Enrollment) => {
    setGeneratingId(e.id);
    api
      .post(`/enrollment/my/certificate/${e.id}/generate`)
      .then(() => {
        toast.success("Certificate generated");
        fetchEnrollments();
      })
      .catch((err) =>
        toast.error(
          err.response?.data?.message || "Failed to generate certificate"
        )
      )
      .finally(() => setGeneratingId(null));
  };

  const handleDownload = (e: Enrollment) => {
    if (!e.certificate_url) {
      toast.info("Certificate is being generated. Please try again shortly.");
      return;
    }
    setDownloadingId(e.id);
    api
      .get(`/enrollment/my/certificate/${e.id}`, { responseType: "blob" })
      .then((res) => {
        const blob = new Blob([res.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const safeName =
          (e.title || "certificate")
            .replace(/[^a-zA-Z0-9-_]/g, "_")
            .slice(0, 60) + ".pdf";
        link.download = safeName;
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Certificate downloaded");
      })
      .catch(() => toast.error("Failed to download certificate"))
      .finally(() => setDownloadingId(null));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Certificates</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Download certificates for courses you have completed
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[280px] gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading certificates...
          </p>
        </div>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="font-medium text-muted-foreground">
              No certificates yet
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Complete courses to earn certificates.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <Card key={e.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <h3 className="text-base font-semibold">{e.title}</h3>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {e.institute_name}
                </p>
                {e.completed_at && (
                  <p className="text-sm">
                    Completed: {new Date(e.completed_at).toLocaleDateString()}
                  </p>
                )}
                <div className="flex gap-2 mt-2">
                  {e.certificate_url ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(e)}
                      disabled={downloadingId === e.id}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      {downloadingId === e.id
                        ? "Downloading..."
                        : "Download Certificate"}
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleGenerate(e)}
                      disabled={generatingId === e.id}
                    >
                      {generatingId === e.id
                        ? "Generating..."
                        : "Generate Certificate"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
