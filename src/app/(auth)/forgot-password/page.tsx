import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password | LogiSight" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      back={{ href: "/login", label: "Back to sign in" }}
      title="Reset your password"
      intro="Enter your email and we will send you a link. It works for one hour."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
