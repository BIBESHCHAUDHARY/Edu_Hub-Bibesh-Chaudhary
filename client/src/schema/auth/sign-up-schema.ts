import { z } from "zod";

export const studentSignUpFormSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(3, { message: "First name must be atleast 3 characters long." })
      .max(12, { message: "First name must be at most 12 characters long." }),

    lastName: z
      .string()
      .trim()
      .min(3, { message: "Last name must be atleast 3 characters long." })
      .max(12, { message: "Last name must be at most 12 characters long." }),

    email: z
      .string()
      .trim()
      .max(50)
      .email({ message: "Please enter a valid email address." }),

    phoneNumber: z
      .string()
      .trim()
      .regex(/^\+?[1-9]\d{1,14}$/, {
        message: "Please enter a valid phone number.",
      }),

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
      .regex(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character.",
      }),

    confirmPassword: z.string().trim(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords didn't matched.",
    path: ["confirmPassword"],
  });

export type StudentSignUpFormValues = z.infer<typeof studentSignUpFormSchema>;

export const instructorSignUpFormSchema = z
  .object({
    instituteId: z.string().trim().min(1, { message: "Please select an institute." }),

    firstName: z
      .string()
      .trim()
      .min(3, { message: "First name must be atleast 3 characters long." })
      .max(12, { message: "First name must be at most 12 characters long." }),

    lastName: z
      .string()
      .trim()
      .min(3, { message: "Last name must be atleast 3 characters long." })
      .max(12, { message: "Last name must be at most 12 characters long." }),

    email: z
      .string()
      .trim()
      .max(50)
      .email({ message: "Please enter a valid email address." }),

    phoneNumber: z
      .string()
      .trim()
      .regex(/^\+?[1-9]\d{1,14}$/, {
        message: "Please enter a valid phone number.",
      }),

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
      .regex(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character.",
      }),

    confirmPassword: z.string().trim(),

    // idDocument: z
    //   .instanceof(File, { message: "ID Document is required." })
    //   .refine((file) => file.size <= 5 * 1024 * 1024, {
    //     message: "File size must be under 5MB.",
    //   }),

    // certifications: z
    //   .array(
    //     z.instanceof(File).refine((file) => file.size <= 5 * 1024 * 1024, {
    //       message: "File size must be under 5MB.",
    //     })
    //   )
    //   .min(1, { message: "Please upload at least one certification." }),

    // cv: z
    //   .instanceof(File, { message: "CV is required." })
    //   .refine((file) => file.size <= 5 * 1024 * 1024, {
    //     message: "CV must be under 5MB.",
    //   }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords didn't matched.",
    path: ["confirmPassword"],
  });

export type InstructorSignUpFormValues = z.infer<
  typeof instructorSignUpFormSchema
>;

export const instituteFormSchema = z.object({
  name: z.string().min(2, "Institute name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is required"),
  address: z.string().min(3, "Address is required"),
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

export type InstituteFormValues = z.infer<typeof instituteFormSchema>;

const courseContentItemSchema = z.object({
  title: z.string().min(1, "Content title is required"),
  content_type: z.string().min(1, "Content type is required"),
  url: z.string().optional(),
  sort_order: z.number().optional(),
});

export const courseFormSchema = z.object({
  title: z.string().min(3, "Course title must be at least 3 characters"),
  description: z.string().optional(),
  duration_hours: z.string().optional(),
  price: z.string().optional(),
  max_students: z.string().optional(),
  content: z
    .array(courseContentItemSchema)
    .min(1, "Course must have at least one content item"),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;
