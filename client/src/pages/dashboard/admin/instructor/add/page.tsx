import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import {
  instructorSignUpFormSchema,
  type InstructorSignUpFormValues,
} from "@/schema/auth/sign-up-schema";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

interface Institute {
  id: number;
  name: string;
  email: string;
}

const AdminAddInstructorPage = () => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [selectedInstituteId, setSelectedInstituteId] = useState<string>("");
  const [loadingInstitutes, setLoadingInstitutes] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/institute/list")
      .then((res) => setInstitutes(res.data.institutes ?? []))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load institutes");
      })
      .finally(() => setLoadingInstitutes(false));
  }, []);

  const form = useForm<InstructorSignUpFormValues>({
    resolver: zodResolver(instructorSignUpFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: InstructorSignUpFormValues) => {
    if (!selectedInstituteId) {
      toast.error("Please select an institute");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/instructors/signup", {
        ...data,
        instituteId: parseInt(selectedInstituteId),
      });

      if (res.status === 201) {
        toast.success("Instructor created successfully");
        navigate("/dashboard/admin/instructors");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create instructor");
    } finally {
      setLoading(false);
    }
  };

  if (loadingInstitutes) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading institutes...</p>
      </div>
    );
  }

  if (institutes.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Instructor</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            No institutes found. Create an institute first, then add
            instructors.
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/admin/institutes/add">Create Institute</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add Instructor</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Create an instructor account and assign to an institute
        </p>
      </div>

      <Separator className="my-6" />

      <Form {...form}>
        <form
          className="space-y-4 max-w-lg"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {/* Institute Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Institute *</label>
            <Select
              value={selectedInstituteId}
              onValueChange={setSelectedInstituteId}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an institute" />
              </SelectTrigger>
              <SelectContent>
                {institutes.map((inst) => (
                  <SelectItem key={inst.id} value={inst.id.toString()}>
                    {inst.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter first name"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter last name"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter email"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input
                    placeholder="+9779812345678"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      disabled={loading}
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-0 top-0 h-full px-3"
                    >
                      {showPassword ? (
                        <EyeIcon className="h-4 w-4" />
                      ) : (
                        <EyeOffIcon className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm password"
                      disabled={loading}
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-0 top-0 h-full px-3"
                    >
                      {showConfirmPassword ? (
                        <EyeIcon className="h-4 w-4" />
                      ) : (
                        <EyeOffIcon className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !selectedInstituteId}
          >
            {loading ? "Creating..." : "Add Instructor"}
          </Button>
        </form>
      </Form>
    </>
  );
};

export default AdminAddInstructorPage;
