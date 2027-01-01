import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loginAction, type LoginActionState } from "./actions";
import LoginForm from "./login-form";

vi.mock("./actions", () => ({
  loginAction: vi.fn(),
}));

const emptyState: LoginActionState = {
  fieldErrors: {},
  formError: null,
  email: "",
};

describe("LoginForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders labelled fields and the submit button", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Email")).toHaveAttribute("name", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password",
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "name",
      "password",
    );
    expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  });

  it("shows returned errors, retains the email, and clears the password", async () => {
    vi.mocked(loginAction).mockResolvedValue({
      fieldErrors: { email: ["Enter a valid email address."] },
      formError: "Invalid email or password.",
      email: "alice@example.com",
    });
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(
      await screen.findByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(screen.getByText("Invalid email or password.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-describedby",
      "login-email-error",
    );
    expect(screen.getByLabelText("Email")).toHaveValue("alice@example.com");
    await waitFor(() =>
      expect(screen.getByLabelText("Password")).toHaveValue(""),
    );
  });

  it("disables the submit button while the action is pending", async () => {
    let finishAction: ((state: LoginActionState) => void) | undefined;
    vi.mocked(loginAction).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishAction = resolve;
        }),
    );
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    const button = screen.getByRole("button", { name: "Log in" });
    await waitFor(() => expect(button).toBeDisabled());
    finishAction?.(emptyState);
    await waitFor(() => expect(button).toBeEnabled());
  });
});
