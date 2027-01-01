import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const sessionMaxAge = 60 * 60 * 24 * 7;

export async function getSession(): Promise<{ userId: string } | null> {
  const token = (await cookies()).get("qt_session")?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
    );
    return typeof payload.sub === "string" ? { userId: payload.sub } : null;
  } catch {
    return null;
  }
}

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
