import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Navbar from "./navbar";

describe("Navbar", () => {
  it("renders the brand and signed-out navigation links", () => {
    render(<Navbar />);

    expect(screen.getByRole("link", { name: "QuickTicket" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/register",
    );
  });
});
