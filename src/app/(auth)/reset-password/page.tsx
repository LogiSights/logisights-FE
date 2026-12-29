import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password | LogiSight", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-center font-heading text-xl font-semibold">Choose a new password</h1>
      {typeof token === "string" && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          This link is incomplete. Open it again from the email we sent you.
        </p>
      )}
      <Link href="/login" className="text-center text-sm font-medium text-primary hover:underline">
        Go to sign in
      </Link>
    </div>
  );
}
