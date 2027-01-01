import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/session";
import { registerAction, type RegisterActionState } from "./actions";

vi.mock("@/lib/db", () => ({
  db: { user: { create: vi.fn() } },
}));

vi.mock("@/lib/session", () => ({
  createSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

const initialState: RegisterActionState = {
  fieldErrors: {},
  formError: null,
  values: { name: "", email: "" },
};

function createFormData({
  name = "  Alex Smith ",
  email = "  Alex@Example.com ",
  password = "correct-horse",
}: {
  name?: string;
  email?: string;
  password?: string;
} = {}) {
  const formData = new FormData();
  formData.set("name", name);
  formData.set("email", email);
  formData.set("password", password);
  formData.set("userId", "forged-user");
  formData.set("status", "forged-status");
  formData.set("id", "forged-id");
  return formData;
}

describe("registerAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns field errors without creating a user or session", async () => {
    const formData = createFormData({
      name: " ",
      email: "not-an-email",
      password: "short",
    });

    const state = await registerAction(initialState, formData);

    expect(state.fieldErrors).toEqual({
      name: ["Name must be 1 to 80 characters."],
      email: ["Enter a valid email address."],
      password: ["Password must be 8 to 72 characters."],
    });
    expect(state.values).toEqual({
      name: " ",
      email: "not-an-email",
    });
    expect(db.user.create).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("stores normalized user data with a bcrypt hash, starts a session, and redirects", async () => {
    vi.mocked(db.user.create).mockResolvedValue({
      id: "user-123",
      email: "alex@example.com",
      name: "Alex Smith",
      passwordHash: "hashed-password",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      registerAction(initialState, createFormData()),
    ).rejects.toThrow("redirect:/tickets");

    const createCall = vi.mocked(db.user.create).mock.calls[0]?.[0];
    expect(createCall?.data.name).toBe("Alex Smith");
    expect(createCall?.data.email).toBe("alex@example.com");
    expect(createCall?.data.passwordHash).not.toBe("correct-horse");
    await expect(
      bcrypt.compare("correct-horse", createCall?.data.passwordHash ?? ""),
    ).resolves.toBe(true);
    expect(createCall?.data).not.toHaveProperty("userId");
    expect(createCall?.data).not.toHaveProperty("status");
    expect(createSession).toHaveBeenCalledWith("user-123");
    expect(redirect).toHaveBeenCalledWith("/tickets");
  });

  it("returns a duplicate-email message for Prisma P2002 errors", async () => {
    vi.mocked(db.user.create).mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "6.19.3",
        meta: { target: ["email"] },
      }),
    );

    const state = await registerAction(initialState, createFormData());

    expect(state.formError).toBe("An account with this email already exists.");
    expect(state.values).toEqual({
      name: "  Alex Smith ",
      email: "  Alex@Example.com ",
    });
    expect(createSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("returns a generic error for unexpected database failures", async () => {
    vi.mocked(db.user.create).mockRejectedValue(
      new Error("private database details"),
    );

    const state = await registerAction(initialState, createFormData());

    expect(state.formError).toBe(
      "Could not create your account. Please try again.",
    );
    expect(JSON.stringify(state)).not.toContain("private database details");
    expect(JSON.stringify(state)).not.toContain("correct-horse");
    expect(createSession).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});
