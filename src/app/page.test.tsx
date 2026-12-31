import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Home page", () => {
  it("renders the QuickTicket heading and primary links", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { name: "QuickTicket", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Create account" })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(screen.getByRole("link", { name: "My Tickets" })).toHaveAttribute(
      "href",
      "/tickets",
    );
  });
});
