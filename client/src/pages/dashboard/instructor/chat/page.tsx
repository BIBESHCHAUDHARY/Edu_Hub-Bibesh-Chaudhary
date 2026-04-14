import { useAppSelector } from "@/redux/hooks";
import InstructorStudentChat from "@/components/chat/instructor-student-chat";

export default function InstructorChatPage() {
  const token = useAppSelector((s) => s.authentication.token);
  const userDetails = useAppSelector((s) => s.authentication.userDetails);
  const role = useAppSelector((s) => s.authentication.role);

  const myUserId = Number(userDetails?.id);
  const mySpecificId = Number(userDetails?.specificId);

  if (role !== "INSTRUCTOR") {
    return null;
  }
  if (!token || !Number.isFinite(myUserId) || !Number.isFinite(mySpecificId)) {
    return (
      <p className="text-sm text-muted-foreground">Sign in as an instructor to use chat.</p>
    );
  }

  return (
    <InstructorStudentChat
      mode="instructor"
      token={token}
      myUserId={myUserId}
      mySpecificId={mySpecificId}
    />
  );
}
