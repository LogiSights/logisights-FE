import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, resetPasswordSchema } from "./schemas";

describe("loginSchema", () => {
  it("accepts a valid login", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "password123" });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "password123" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const base = {
    fullName: "Jane Sender",
    email: "jane@example.com",
    phone: "254712345678",
    password: "password123",
    confirmPassword: "password123",
    role: "SENDER" as const,
  };

  it("accepts a valid registration", () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({ ...base, confirmPassword: "different123" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["confirmPassword"]);
    }
  });

  it("rejects a short password and a phone number M-Pesa cannot use", () => {
    expect(registerSchema.safeParse({ ...base, password: "short", confirmPassword: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, phone: "12345678" }).success).toBe(false);
  });

  it("asks drivers, and only drivers, for a city", () => {
    expect(registerSchema.safeParse({ ...base, role: "PICKUP" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, role: "DRIVER", baseCity: "KISUMU" }).success).toBe(true);
    const result = registerSchema.safeParse({ ...base, role: "DRIVER", baseCity: null });
    expect(result.error?.issues[0].path).toEqual(["baseCity"]);
  });

  it("rejects an admin role", () => {
    const result = registerSchema.safeParse({ ...base, role: "ADMIN" });
    expect(result.success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("needs a long enough password entered twice", () => {
    const check = (password: string, confirmPassword: string) =>
      resetPasswordSchema.safeParse({ password, confirmPassword }).success;
    expect(check("password123", "password123")).toBe(true);
    expect(check("password123", "password124")).toBe(false);
    expect(check("short", "short")).toBe(false);
  });
});
