import { SignJWT } from "jose";
import { cookies } from "next/headers";

const sessionMaxAge = 60 * 60 * 24 * 7;

export async function createSession(userId: string): Promise<void> {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET must be set to create a session.");
  }

  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(secret));

  (await cookies()).set("qt_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionMaxAge,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).set("qt_session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
