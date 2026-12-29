import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create your account | LogiSight" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      headline="Book a parcel, pay with M-Pesa and follow it to the door."
      hasLongForm
    >
      <RegisterForm />
      <AuthLink question="Already have an account?" href="/login">
        Sign in
      </AuthLink>
    </AuthShell>
  );
}
