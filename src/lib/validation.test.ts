import * as z from "zod";
import { describe, expect, it } from "vitest";
import {
  createTicketSchema,
  descriptionSchema,
  emailSchema,
  loginSchema,
  nameSchema,
  passwordSchema,
  prioritySchema,
  registerSchema,
  subjectSchema,
} from "./validation";

describe("emailSchema", () => {
  it("trims and lowercases valid email addresses", () => {
    expect(emailSchema.parse("  Alice@Example.COM ")).toBe("alice@example.com");
  });

  it.each(["alice", "alice@", "@example.com", "alice@example"])(
    "rejects %s with a user-facing message",
    (email) => {
      const result = emailSchema.safeParse(email);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Enter a valid email address.",
        );
      }
    },
  );
});

describe("nameSchema", () => {
  it("accepts trimmed names from 1 through 80 characters", () => {
    expect(nameSchema.parse(" A ")).toBe("A");
    expect(nameSchema.parse("a".repeat(80))).toBe("a".repeat(80));
  });

  it.each(["", "   ", "a".repeat(81)])(
    "rejects invalid names with the expected message",
    (name) => {
      const result = nameSchema.safeParse(name);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Name must be 1 to 80 characters.",
        );
      }
    },
  );
});

describe("passwordSchema", () => {
  it("accepts 8 through 72 characters without trimming", () => {
    expect(passwordSchema.parse("a".repeat(8))).toBe("a".repeat(8));
    expect(passwordSchema.parse("a".repeat(72))).toBe("a".repeat(72));
    expect(passwordSchema.parse(" 123456 ")).toBe(" 123456 ");
  });

  it.each(["a".repeat(7), "a".repeat(73)])(
    "rejects invalid password lengths with the expected message",
    (password) => {
      const result = passwordSchema.safeParse(password);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Password must be 8 to 72 characters.",
        );
      }
    },
  );
});

describe("subjectSchema", () => {
  it("accepts trimmed subjects from 1 through 120 characters", () => {
    expect(subjectSchema.parse(" A ")).toBe("A");
    expect(subjectSchema.parse("a".repeat(120))).toBe("a".repeat(120));
  });

  it.each(["", "   ", "a".repeat(121)])(
    "rejects invalid subjects with the expected message",
    (subject) => {
      const result = subjectSchema.safeParse(subject);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Subject must be 1 to 120 characters.",
        );
      }
    },
  );
});

describe("descriptionSchema", () => {
  it("accepts trimmed descriptions from 1 through 2000 characters", () => {
    expect(descriptionSchema.parse(" A ")).toBe("A");
    expect(descriptionSchema.parse("a".repeat(2000))).toBe("a".repeat(2000));
  });

  it.each(["", "   ", "a".repeat(2001)])(
    "rejects invalid descriptions with the expected message",
    (description) => {
      const result = descriptionSchema.safeParse(description);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Description must be 1 to 2000 characters.",
        );
      }
    },
  );
});

describe("prioritySchema", () => {
  it.each(["LOW", "MEDIUM", "HIGH"])("accepts %s", (priority) => {
    expect(prioritySchema.parse(priority)).toBe(priority);
  });

  it.each(["low", "URGENT", ""])(
    "rejects %s with the expected message",
    (priority) => {
      const result = prioritySchema.safeParse(priority);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "Choose a priority of Low, Medium, or High.",
        );
      }
    },
  );
});

describe("registerSchema", () => {
  it("validates the fields and returns a normalized email", () => {
    expect(
      registerSchema.parse({
        name: " Alice ",
        email: "  Alice@Example.COM ",
        password: "password1",
      }),
    ).toEqual({
      name: "Alice",
      email: "alice@example.com",
      password: "password1",
    });
  });

  it("requires name, email, and password with their respective messages", () => {
    expect(
      registerSchema.safeParse({
        email: "alice@example.com",
        password: "password1",
      }),
    ).toMatchObject({
      success: false,
      error: { issues: [{ path: ["name"], message: "Name must be 1 to 80 characters." }] },
    });
    expect(
      registerSchema.safeParse({ name: "Alice", password: "password1" }),
    ).toMatchObject({
      success: false,
      error: {
        issues: [{ path: ["email"], message: "Enter a valid email address." }],
      },
    });
    expect(
      registerSchema.safeParse({ name: "Alice", email: "alice@example.com" }),
    ).toMatchObject({
      success: false,
      error: {
        issues: [
          { path: ["password"], message: "Password must be 8 to 72 characters." },
        ],
      },
    });
  });

  it("maps validation messages to individual fields", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "bad",
      password: "short",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors).toEqual({
        name: ["Name must be 1 to 80 characters."],
        email: ["Enter a valid email address."],
        password: ["Password must be 8 to 72 characters."],
      });
    }
  });
});

describe("loginSchema", () => {
  it("accepts a one-character password", () => {
    expect(
      loginSchema.parse({ email: "alice@example.com", password: "x" }),
    ).toEqual({ email: "alice@example.com", password: "x" });
  });

  it("rejects an empty password and invalid email with user-facing messages", () => {
    expect(
      loginSchema.safeParse({ email: "alice@example.com", password: "" }),
    ).toMatchObject({
      success: false,
      error: { issues: [{ path: ["password"], message: "Enter your password." }] },
    });
    expect(
      loginSchema.safeParse({ email: "bad", password: "password1" }),
    ).toMatchObject({
      success: false,
      error: {
        issues: [{ path: ["email"], message: "Enter a valid email address." }],
      },
    });
  });
});

describe("createTicketSchema", () => {
  it("validates ticket fields and strips userId, status, and id", () => {
    expect(
      createTicketSchema.parse({
        subject: " Help ",
        description: " Issue details ",
        priority: "HIGH",
        userId: "user-1",
        status: "CLOSED",
        id: "ticket-1",
      }),
    ).toEqual({
      subject: "Help",
      description: "Issue details",
      priority: "HIGH",
    });
  });

  it("rejects bad priority with the configured message", () => {
    const result = createTicketSchema.safeParse({
      subject: "Help",
      description: "Issue details",
      priority: "URGENT",
    });

    expect(result).toMatchObject({
      success: false,
      error: {
        issues: [
          {
            path: ["priority"],
            message: "Choose a priority of Low, Medium, or High.",
          },
        ],
      },
    });
  });
});
