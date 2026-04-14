import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<{
    full_name: string;
    email: string;
    phone?: string;
  } | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    api
      .get("/student/profile")
      .then((res) => {
        const u = res.data.user;
        setProfile(u);
        setFullName(u?.full_name ?? "");
        setPhone(u?.phone ?? "");
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = () => {
    api
      .patch("/student/profile", { full_name: fullName, phone })
      .then(() => toast.success("Profile updated"))
      .catch(() => toast.error("Update failed"));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <Card className="max-w-md mx-auto mt-12">
        <CardContent className="pt-6 text-center">
          <p className="text-muted-foreground">Could not load profile.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Update your personal details
        </p>
      </div>
      <Card>
        <CardHeader>
          <span className="text-sm font-medium text-muted-foreground">
            Personal details
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Full name</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input value={profile.email} disabled />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Button onClick={handleSave}>Save</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <span className="text-sm font-medium text-muted-foreground">
            Change password
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Current password</label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="text-sm font-medium">New password</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Confirm new password</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (!currentPassword || !newPassword || !confirmPassword) {
                toast.error("Please fill all password fields.");
                return;
              }
              if (newPassword !== confirmPassword) {
                toast.error("New passwords do not match.");
                return;
              }
              setChangingPassword(true);
              api
                .post("/auth/change-password", {
                  currentPassword,
                  newPassword,
                })
                .then(() => {
                  toast.success("Password updated.");
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                })
                .catch((err) => {
                  const msg =
                    err.response?.data?.message ||
                    "Failed to change password.";
                  toast.error(msg);
                })
                .finally(() => setChangingPassword(false));
            }}
            disabled={changingPassword}
          >
            {changingPassword ? "Updating..." : "Update password"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
