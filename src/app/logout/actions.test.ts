import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { destroySession } from "@/lib/session";
import { logoutAction } from "./actions";

vi.mock("@/lib/session", () => ({
  destroySession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

describe("logoutAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("destroys the session and redirects to login", async () => {
    await expect(logoutAction()).rejects.toThrow("redirect:/login");

    expect(destroySession).toHaveBeenCalledOnce();
    expect(redirect).toHaveBeenCalledWith("/login");
  });
});
