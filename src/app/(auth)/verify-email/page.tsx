import type { Metadata } from "next";
import Link from "next/link";
import { VerifyEmail } from "@/components/auth/verify-email";

export const metadata: Metadata = { title: "Confirm your email | LogiSight", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-center font-heading text-xl font-semibold">Confirm your email</h1>
      {typeof token === "string" && token ? (
        <VerifyEmail token={token} />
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
