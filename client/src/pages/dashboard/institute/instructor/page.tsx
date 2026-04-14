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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface Instructor {
  instructorId: number;
  full_name: string;
  email: string;
  phone_number: string;
  approved: boolean;
  instituteId: number;
  instituteName: string;
  institutePhone: string;
  instituteAddress: string;
  instituteIsActive: boolean;
}

const InstructorListPage = () => {
  const [loading, setLoading] = useState(false);
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  useEffect(() => {
    const fetchInstructors = async () => {
      setLoading(true);
      try {
        const res = await api.get("/instructor/list");
        setInstructors(res.data.instructors ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstructors();
  }, []);

  const handleToggle = async (instructorId: number, currentStatus: boolean) => {
    try {
      const res = await api.patch(`/instructor/approve/${instructorId}`, {
        approved: !currentStatus,
      });
      setInstructors((prev) =>
        prev.map((inst) =>
          inst.instructorId === instructorId
            ? { ...inst, approved: !currentStatus }
            : inst
        )
      );
      toast.success(res.data?.message ?? "Updated");
    } catch (error) {
      console.error("Failed to update approval:", error);
      toast.error("Error updating approval");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Instructors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and approve instructors for your institute
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/institute/instructors/add">
            <Plus className="h-4 w-4 mr-2" />
            Add Instructor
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
              <TableHead className="bg-muted/50">Approved</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-sm text-muted-foreground">
                      Loading instructors...
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : !instructors?.length ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <p className="text-sm text-muted-foreground">
                    No instructors found.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              instructors.map((inst) => (
                <TableRow key={inst.instructorId}>
                  <TableCell className="font-medium">
                    {inst.full_name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {inst.email}
                  </TableCell>
                  <TableCell>{inst.phone_number || "—"}</TableCell>
                  <TableCell>
                    <Switch
                      checked={inst.approved}
                      onCheckedChange={() =>
                        handleToggle(inst.instructorId, inst.approved)
                      }
                    />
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

export default InstructorListPage;
