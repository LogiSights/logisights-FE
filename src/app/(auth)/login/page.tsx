import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SwitchAuthLink } from "@/components/auth/switch-auth-link";

export const metadata: Metadata = { title: "Sign in | LogiSight" };

export default function LoginPage() {
  return (
    <AuthShell title="Sign in">
      <Suspense>
        <LoginForm />
        <SwitchAuthLink question="New to LogiSight?" href="/register">
          Create an account
        </SwitchAuthLink>
      </Suspense>
      <div className="border-t-2 border-muted pt-5">
        <AuthLink question="Waiting for a parcel?" href="/track">
          Track it here
        </AuthLink>
      </div>
    </AuthShell>
  );
}
