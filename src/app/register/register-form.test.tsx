import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerAction, type RegisterActionState } from "./actions";
import RegisterForm from "./register-form";

vi.mock("./actions", () => ({
  registerAction: vi.fn(),
}));

const emptyState: RegisterActionState = {
  fieldErrors: {},
  formError: null,
  values: { name: "", email: "" },
};

describe("RegisterForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders labelled fields and the submit button", () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText("Name")).toHaveAttribute("name", "name");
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
    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeEnabled();
  });

  it("shows returned field and form errors and retains safe values", async () => {
    vi.mocked(registerAction).mockResolvedValue({
      fieldErrors: { email: ["Enter a valid email address."] },
      formError: "An account with this email already exists.",
      values: { name: "Alex Smith", email: "alex@example.com" },
    });
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Alex Smith" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Enter a valid email address."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("An account with this email already exists."),
    ).toHaveAttribute("role", "alert");
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-describedby",
      "register-email-error",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("Alex Smith");
    expect(screen.getByLabelText("Email")).toHaveValue("alex@example.com");
    await waitFor(() =>
      expect(screen.getByLabelText("Password")).toHaveValue(""),
    );
  });

  it("disables the submit button while the action is pending", async () => {
    let finishAction: ((state: RegisterActionState) => void) | undefined;
    vi.mocked(registerAction).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishAction = resolve;
        }),
    );
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Alex Smith" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct-horse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    const button = screen.getByRole("button", { name: "Create account" });
    await waitFor(() => expect(button).toBeDisabled());
    finishAction?.(emptyState);
    await waitFor(() => expect(button).toBeEnabled());
  });
});
