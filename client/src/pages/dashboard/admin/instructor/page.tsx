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
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Instructors</h1>
          <p className="text-sm text-muted-foreground">
            Manage registered instructors
          </p>
        </div>

        <Button onClick={() => navigate("add")}>
          <Plus className="h-4 w-4 mr-2" />
          Add Instructor
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Institute</TableHead>
              <TableHead>Approved</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : instructors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No instructors found
                </TableCell>
              </TableRow>
            ) : (
              instructors.map((inst) => (
                <TableRow key={inst.instructorId}>
                  <TableCell>{inst.full_name}</TableCell>
                  <TableCell>{inst.email}</TableCell>
                  <TableCell>{inst.phone_number}</TableCell>
                  <TableCell>{inst.instituteName}</TableCell>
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
