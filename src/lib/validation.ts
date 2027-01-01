import * as z from "zod";

const nameError = "Name must be 1 to 80 characters.";
const emailError = "Enter a valid email address.";
const passwordError = "Password must be 8 to 72 characters.";
const subjectError = "Subject must be 1 to 120 characters.";
const descriptionError = "Description must be 1 to 2000 characters.";
const priorityError = "Choose a priority of Low, Medium, or High.";

export const nameSchema = z
  .string({ error: nameError })
  .trim()
  .min(1, { error: nameError })
  .max(80, { error: nameError });

export const emailSchema = z
  .string({ error: emailError })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: emailError }));

export const passwordSchema = z
  .string({ error: passwordError })
  .min(8, { error: passwordError })
  .max(72, { error: passwordError });

export const subjectSchema = z
  .string({ error: subjectError })
  .trim()
  .min(1, { error: subjectError })
  .max(120, { error: subjectError });

export const descriptionSchema = z
  .string({ error: descriptionError })
  .trim()
  .min(1, { error: descriptionError })
  .max(2000, { error: descriptionError });

export const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"], {
  error: priorityError,
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "Enter your password." })
    .min(1, { error: "Enter your password." })
    .max(72, { error: "Enter your password." }),
});

export const createTicketSchema = z.object({
  subject: subjectSchema,
  description: descriptionSchema,
  priority: prioritySchema,
});
