import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
import { loginAction, type LoginActionState } from "./actions";

vi.mock("@/lib/db", () => ({
  db: { user: { findUnique: vi.fn() } },
}));

vi.mock("@/lib/session", () => ({
  createSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

const initialState: LoginActionState = {
  fieldErrors: {},
  formError: null,
  email: "",
};

function createFormData({
  email = "  ALICE@Example.com ",
  password = "password123",
}: {
  email?: string;
  password?: string;
} = {}) {
  const formData = new FormData();
  formData.set("email", email);
  formData.set("password", password);
  formData.set("userId", "forged-user");
  formData.set("status", "forged-status");
  return formData;
}

function createUser(passwordHash: string) {
  return {
    id: "user-123",
    email: "alice@example.com",
    name: "Alice",
    passwordHash,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

describe("loginAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns field errors without querying the database or creating a session", async () => {
    const state = await loginAction(
      initialState,
      createFormData({ email: "not-an-email", password: "" }),
    );

    expect(state.fieldErrors).toEqual({
      email: ["Enter a valid email address."],
      password: ["Enter your password."],
    });
    expect(state.email).toBe("not-an-email");
    expect(db.user.findUnique).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("uses the same generic error for an unknown email", async () => {
    vi.mocked(db.user.findUnique).mockResolvedValue(null);

    const state = await loginAction(initialState, createFormData());

    expect(state.formError).toBe("Invalid email or password.");
    expect(createSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("uses the same generic error for a wrong password", async () => {
    vi.mocked(db.user.findUnique).mockResolvedValue(
      createUser(await bcrypt.hash("different-password", 4)),
    );

    const state = await loginAction(initialState, createFormData());

    expect(state.formError).toBe("Invalid email or password.");
    expect(createSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("normalizes the lookup email, starts a session, and redirects on success", async () => {
    vi.mocked(db.user.findUnique).mockResolvedValue(
      createUser(await bcrypt.hash("password123", 4)),
    );

    await expect(
      loginAction(initialState, createFormData()),
    ).rejects.toThrow("redirect:/tickets");

    expect(db.user.findUnique).toHaveBeenCalledWith({
      where: { email: "alice@example.com" },
      select: { id: true, passwordHash: true },
    });
    expect(createSession).toHaveBeenCalledWith("user-123");
    expect(redirect).toHaveBeenCalledWith("/tickets");
  });

  it("returns a generic error without leaking details after a database failure", async () => {
    vi.mocked(db.user.findUnique).mockRejectedValue(
      new Error("private database details"),
    );

    const state = await loginAction(
      initialState,
      createFormData({ password: "private-password" }),
    );

    expect(state.formError).toBe("Could not log you in. Please try again.");
    expect(JSON.stringify(state)).not.toContain("private database details");
    expect(JSON.stringify(state)).not.toContain("private-password");
    expect(createSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});
