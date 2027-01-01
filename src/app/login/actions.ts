"use server";

import bcrypt from "bcryptjs";
import * as z from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import { redirect } from "next/navigation";

export type LoginActionState = {
  fieldErrors: Partial<Record<"email" | "password", string[] | undefined>>;
  formError: string | null;
  email: string;
};

const invalidCredentialsError = "Invalid email or password.";
const unexpectedError = "Could not log you in. Please try again.";

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const email = typeof rawEmail === "string" ? rawEmail : "";

  const result = loginSchema.safeParse({
    email,
    password: typeof rawPassword === "string" ? rawPassword : undefined,
  });

  if (!result.success) {
    return {
      fieldErrors: z.flattenError(result.error).fieldErrors,
      formError: null,
      email,
    };
  }

  let user: { id: string; passwordHash: string } | null;

  try {
    user = await db.user.findUnique({
      where: { email: result.data.email },
      select: { id: true, passwordHash: true },
    });
  } catch {
    return { fieldErrors: {}, formError: unexpectedError, email };
  }

  if (!user) {
    return { fieldErrors: {}, formError: invalidCredentialsError, email };
  }

  let passwordMatches: boolean;

  try {
    passwordMatches = await bcrypt.compare(
      result.data.password,
      user.passwordHash,
    );
  } catch {
    return { fieldErrors: {}, formError: unexpectedError, email };
  }

  if (!passwordMatches) {
    return { fieldErrors: {}, formError: invalidCredentialsError, email };
  }

  try {
    await createSession(user.id);
  } catch {
    return { fieldErrors: {}, formError: unexpectedError, email };
  }

  redirect("/tickets");
}
