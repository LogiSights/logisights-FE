import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password | LogiSight", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const isComplete = typeof token === "string" && token !== "";

  return (
    <AuthShell
      title="Choose a new password"
      intro={isComplete ? undefined : "This link is incomplete. Open it again from the email we sent you."}
    >
      {isComplete && <ResetPasswordForm token={token} />}
      <AuthLink href="/login">Go to sign in</AuthLink>
    </AuthShell>
  );
}
