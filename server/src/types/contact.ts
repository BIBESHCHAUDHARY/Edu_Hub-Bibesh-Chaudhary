export type ContactSubject =
  | "sales"
  | "support"
  | "partnership"
  | "feedback"
  | "other";

export interface CreateContactSubmissionBody {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  subject: ContactSubject;
  message: string;
}

