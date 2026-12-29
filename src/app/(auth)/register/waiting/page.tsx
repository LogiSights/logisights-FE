import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "We are checking your details | LogiSight" };

export default function RegisterWaitingPage() {
  return (
    <AuthShell
      title="We are checking your details"
      intro="Your account is created. An admin looks at it next, and we email you as soon as you can sign in. Until then, use the link we just sent to confirm your email address."
    >
      <AuthLink question="Been approved?" href="/login">
        Sign in
      </AuthLink>
    </AuthShell>
  );
}
