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
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAppSelector } from "@/redux/hooks";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface Instructor {
  instructorid: number;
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
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const { token } = useAppSelector((state) => state.authentication);

  useEffect(() => {
    const fetchInstructors = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          "http://localhost:3000/api/instructor/list",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setInstructors(res.data.instructors);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstructors();
  }, [token]);

  const handleToggle = async (instructorId: number, currentStatus: boolean) => {
    try {
      const res = await axios.patch(
        `http://localhost:3000/api/instructor/approve/${instructorId}`,
        { approved: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setInstructors((prev) =>
        prev.map((inst) =>
          inst.instructorid === instructorId
            ? { ...inst, approved: !currentStatus }
            : inst,
        ),
      );

      toast.success(res.data.message);
    } catch (error) {
      console.error("Failed to update approval:", error);
      toast.error("Error updating approval");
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
            ) : instructors?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No instructors found
                </TableCell>
              </TableRow>
            ) : (
              instructors?.map((inst) => (
                <TableRow key={inst.instructorid}>
                  <TableCell>{inst.full_name}</TableCell>
                  <TableCell>{inst.email}</TableCell>
                  <TableCell>{inst.phone_number}</TableCell>
                  <TableCell>
                    <Switch
                      checked={inst.approved}
                      onCheckedChange={() =>
                        handleToggle(inst.instructorid, inst.approved)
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
