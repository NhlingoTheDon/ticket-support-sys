import { render, screen } from "@testing-library/react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSession } from "@/lib/session";
import TicketsAuthGate from "./tickets-auth-gate";

vi.mock("@/lib/session", () => ({
  getSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

describe("TicketsLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects anonymous visitors to login", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    await expect(
      TicketsAuthGate({ children: <p>Private tickets</p> }),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("renders children for an authenticated visitor", async () => {
    vi.mocked(getSession).mockResolvedValue({ userId: "user-123" });
    const children: ReactNode = <p>Private tickets</p>;

    render(await TicketsAuthGate({ children }));

    expect(screen.getByText("Private tickets")).toBeInTheDocument();
    expect(redirect).not.toHaveBeenCalled();
  });
});
