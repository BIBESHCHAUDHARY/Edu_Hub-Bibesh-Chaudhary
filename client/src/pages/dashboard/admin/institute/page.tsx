import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";

interface Institute {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

const InstituteListPage = () => {
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInstitutes = async () => {
      setLoading(true);
      try {
        const res = await api.get("/institute/list");
        setInstitutes(res.data.institutes ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutes();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Institutes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            View and manage registered institutes
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/admin/institutes/add">
            <Plus className="h-4 w-4 mr-2" />
            Add Institute
          </Link>
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="bg-muted/50">Name</TableHead>
              <TableHead className="bg-muted/50">Email</TableHead>
              <TableHead className="bg-muted/50">Phone</TableHead>
              <TableHead className="bg-muted/50">Address</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-sm text-muted-foreground">
                      Loading institutes...
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : !institutes?.length ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <p className="text-sm text-muted-foreground">
                    No institutes found.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              institutes.map((institute) => (
                <TableRow key={institute.id}>
                  <TableCell className="font-medium">
                    {institute.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {institute.email}
                  </TableCell>
                  <TableCell>{institute.phone || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {institute.address || "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default InstituteListPage;
