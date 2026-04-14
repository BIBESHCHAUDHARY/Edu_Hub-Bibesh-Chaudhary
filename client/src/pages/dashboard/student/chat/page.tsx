import { useAppSelector } from "@/redux/hooks";
import InstructorStudentChat from "@/components/chat/instructor-student-chat";

export default function StudentChatPage() {
  const token = useAppSelector((s) => s.authentication.token);
  const userDetails = useAppSelector((s) => s.authentication.userDetails);
  const role = useAppSelector((s) => s.authentication.role);

  const myUserId = Number(userDetails?.id);
  const mySpecificId = Number(userDetails?.specificId);

  if (role !== "STUDENT") {
    return null;
  }
  if (!token || !Number.isFinite(myUserId) || !Number.isFinite(mySpecificId)) {
    return (
      <p className="text-sm text-muted-foreground">Sign in as a student to use chat.</p>
    );
  }

  return (
    <InstructorStudentChat
      mode="student"
      token={token}
      myUserId={myUserId}
      mySpecificId={mySpecificId}
    />
  );
}
