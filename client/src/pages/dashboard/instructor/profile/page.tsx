import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export default function InstructorProfilePage() {
  const [profile, setProfile] = useState<{ full_name: string; email: string; phone?: string; bio?: string } | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/instructor/profile")
      .then((res) => {
        const u = res.data.user || res.data.instructor;
        setProfile(u);
        setFullName(u?.full_name ?? "");
        setPhone(u?.phone ?? "");
        setBio(u?.bio ?? "");
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = () => {
    api
      .patch("/instructor/profile", { full_name: fullName, phone, bio })
      .then(() => toast.success("Profile updated"))
      .catch(() => toast.error("Update failed"));
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="space-y-4 max-w-lg">
      <h1 className="text-2xl font-semibold">My Profile</h1>
      <Card>
        <CardHeader>Personal details</CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Full name</label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input value={profile?.email ?? ""} disabled />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Bio</label>
            <Input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short bio..." />
          </div>
          <Button onClick={handleSave}>Save</Button>
        </CardContent>
      </Card>
    </div>
  );
}
