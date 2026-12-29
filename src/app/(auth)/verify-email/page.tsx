import type { Metadata } from "next";
import { AuthLink, AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmail } from "@/components/auth/verify-email";

export const metadata: Metadata = { title: "Confirm your email | LogiSight", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  const isComplete = typeof token === "string" && token !== "";

  return (
    <AuthShell
      title="One tap to confirm your email"
      intro={
        isComplete
          ? "This makes sure delivery updates and receipts reach you."
          : "This link is incomplete. Open it again from the email we sent you."
      }
    >
      {isComplete && <VerifyEmail token={token} />}
      <AuthLink href="/login">Go to sign in</AuthLink>
    </AuthShell>
  );
}
