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
  const navigate = useNavigate();
  const { token } = useAppSelector((state) => state.authentication);

  useEffect(() => {
    const fetchInstitutes = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          "http://localhost:3000/api/institute/list",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setInstitutes(res.data.institutes);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutes();
  }, [token]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Institutes</h1>
          <p className="text-sm text-muted-foreground">
            Manage registered institutes
          </p>
        </div>

        <Button onClick={() => navigate("add")}>
          <Plus className="h-4 w-4 mr-2" />
          Add Institute
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : institutes?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No institutes found
                </TableCell>
              </TableRow>
            ) : (
              institutes?.map((institute) => (
                <TableRow key={institute?.id}>
                  <TableCell>{institute?.name}</TableCell>
                  <TableCell>{institute?.email}</TableCell>
                  <TableCell>{institute?.phone}</TableCell>
                  <TableCell>{institute?.address}</TableCell>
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
