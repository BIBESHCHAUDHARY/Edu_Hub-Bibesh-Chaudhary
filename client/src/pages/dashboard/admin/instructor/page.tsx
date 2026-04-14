import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";

interface Instructor {
  instructorId: number;
  userId: number;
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
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInstructors = async () => {
      setLoading(true);
      try {
        const res = await api.get("/instructor/admin/list");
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
      await api.patch(`/instructor/admin/approve/${instructorId}`, {
        approved: !currentStatus,
      });
      setInstructors((prev) =>
        prev.map((inst) =>
          inst.instructorId === instructorId
            ? { ...inst, approved: !currentStatus }
            : inst
        )
      );
    } catch (error) {
      console.error("Failed to update approval:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Instructors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Approve and manage instructors by institute
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/admin/instructors/add">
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
              <TableHead className="bg-muted/50">Institute</TableHead>
              <TableHead className="bg-muted/50">Approved</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-sm text-muted-foreground">
                      Loading instructors...
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : instructors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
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
                  <TableCell>{inst.instituteName || "—"}</TableCell>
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
