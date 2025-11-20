import { z } from "zod";

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .max(50)
    .email({ message: "Please enter a valid email address." }),
  password: z
    .string()
    .trim()
    .min(8, { message: "Password must be at least 8 characters long." })
    .max(30, { message: "Password must be at most 30 characters long." })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter.",
    })
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter.",
    })
    .regex(/[0-9]/, {
      message: "Password must contain at least one Number.",
    })
    .regex(/[^A-Za-z0-9]/, {
      message: "Password must contain at least one special character.",
    }),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
