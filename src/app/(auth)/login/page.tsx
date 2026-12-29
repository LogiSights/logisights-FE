import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in | LogiSight" };

export default function LoginPage() {
  return (
    <AuthShell title="Sign in">
      <Suspense>
        <LoginForm />
      </Suspense>
      <AuthLink question="New to LogiSight?" href="/register">
        Create an account
      </AuthLink>
      <div className="border-t-2 border-muted pt-5">
        <AuthLink question="Waiting for a parcel?" href="/track">
          Track it here
        </AuthLink>
      </div>
    </AuthShell>
  );
}
