// @vitest-environment node

import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSession, destroySession } from "./session";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

const cookieSet = vi.fn();

describe("createSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("AUTH_SECRET", "session-test-secret");
    vi.stubEnv("NODE_ENV", "production");
    vi.mocked(cookies).mockResolvedValue({ set: cookieSet } as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sets a seven-day HS256 session cookie with secure production options", async () => {
    const now = Math.floor(Date.now() / 1000);
    await expect(createSession("user-123")).resolves.toBeUndefined();

    const [, token] = cookieSet.mock.calls[0] ?? [];
    expect(typeof token).toBe("string");
    if (typeof token !== "string") {
      throw new Error("The session cookie token was not set.");
    }

    const { payload, protectedHeader } = await jwtVerify(
      token,
      new TextEncoder().encode("session-test-secret"),
    );
    expect(protectedHeader.alg).toBe("HS256");
    expect(payload.sub).toBe("user-123");
    expect(payload.exp).toBeGreaterThanOrEqual(now + 60 * 60 * 24 * 7);
    expect(payload.exp).toBeLessThanOrEqual(now + 60 * 60 * 24 * 7 + 1);
    expect(cookieSet).toHaveBeenCalledWith("qt_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  });

  describe("destroySession", () => {
    beforeEach(() => {
      vi.clearAllMocks();
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("AUTH_SECRET", "");
      vi.mocked(cookies).mockResolvedValue({ set: cookieSet } as never);
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("expires the session cookie with matching production options", async () => {
      await expect(destroySession()).resolves.toBeUndefined();

      expect(cookieSet).toHaveBeenCalledWith("qt_session", "", {
        httpOnly: true,
        sameSite: "lax",
        secure: true,
        path: "/",
        maxAge: 0,
      });
    });

    it("does not set a secure cookie outside production", async () => {
      vi.stubEnv("NODE_ENV", "development");

      await destroySession();

      expect(cookieSet.mock.calls[0]?.[2]).toMatchObject({ secure: false });
    });
  });

  it("does not set a secure cookie outside production", async () => {
    vi.stubEnv("NODE_ENV", "development");

    await createSession("user-123");

    expect(cookieSet.mock.calls[0]?.[2]).toMatchObject({ secure: false });
  });

  it("fails clearly when AUTH_SECRET is missing", async () => {
    vi.stubEnv("AUTH_SECRET", "");

    await expect(createSession("user-123")).rejects.toThrow(
      "AUTH_SECRET must be set to create a session.",
    );
    expect(cookies).not.toHaveBeenCalled();
  });
});
