"use server";

import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as z from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
import { registerSchema } from "@/lib/validation";
import { redirect } from "next/navigation";

export type RegisterActionState = {
  fieldErrors: Partial<
    Record<"name" | "email" | "password", string[] | undefined>
  >;
  formError: string | null;
  values: {
    name: string;
    email: string;
  };
};

export async function registerAction(
  _previousState: RegisterActionState,
  formData: FormData,
): Promise<RegisterActionState> {
  const rawName = formData.get("name");
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const values = {
    name: typeof rawName === "string" ? rawName : "",
    email: typeof rawEmail === "string" ? rawEmail : "",
  };

  const result = registerSchema.safeParse({
    name: values.name,
    email: values.email,
    password: typeof rawPassword === "string" ? rawPassword : undefined,
  });

  if (!result.success) {
    return {
      fieldErrors: z.flattenError(result.error).fieldErrors,
      formError: null,
      values,
    };
  }

  try {
    const user = await db.user.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        passwordHash: await bcrypt.hash(result.data.password, 12),
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        fieldErrors: {},
        formError: "An account with this email already exists.",
        values,
      };
    }

    return {
      fieldErrors: {},
      formError: "Could not create your account. Please try again.",
      values,
    };
  }

  redirect("/tickets");
}
