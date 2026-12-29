import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { SwitchAuthLink } from "@/components/auth/switch-auth-link";

export const metadata: Metadata = { title: "Create your account | LogiSight" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      headline="Book a parcel, pay with M-Pesa and follow it to the door."
      hasLongForm
    >
      <Suspense>
        <RegisterForm />
        <SwitchAuthLink question="Already have an account?" href="/login">
          Sign in
        </SwitchAuthLink>
      </Suspense>
    </AuthShell>
  );
}
