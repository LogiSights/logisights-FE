import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password | LogiSight" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      intro="Enter your email and we will send you a link. It works for one hour."
    >
      <ForgotPasswordForm />
      <AuthLink question="Remembered it?" href="/login">
        Back to sign in
      </AuthLink>
    </AuthShell>
  );
}
