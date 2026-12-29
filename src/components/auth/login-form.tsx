"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { homeForRole } from "@/lib/auth/roles";
import { loginSchema, type LoginValues } from "@/lib/auth/schemas";
import type { Role } from "@/types/models";

const QUICK_LOGIN_ROLES: Role[] = ["SENDER", "DRIVER", "PICKUP", "ADMIN"];

/** The API seeds these accounts in its own dev mode only. This block is dropped from production builds. */
const SHOW_QUICK_LOGIN = process.env.NODE_ENV === "development";
const DEV_PASSWORD = "logisights-dev";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [quickLoginRole, setQuickLoginRole] = useState<Role | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function handleSuccess(role: Role, name: string) {
    toast.success(`Welcome back, ${name}!`);
    const returnUrl = searchParams.get("returnUrl");
    const isSafeReturnUrl =
      !!returnUrl && returnUrl.startsWith("/") && !returnUrl.startsWith("//") && !returnUrl.startsWith("/\\");
    router.push(isSafeReturnUrl ? returnUrl : homeForRole(role));
  }

  async function onSubmit(values: LoginValues) {
    try {
      const user = await login(values.email, values.password);
      await handleSuccess(user.role, user.name);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function onQuickLogin(role: Role) {
    setQuickLoginRole(role);
    try {
      const user = await login(`${role.toLowerCase()}@logisights.dev`, DEV_PASSWORD);
      await handleSuccess(user.role, user.name);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setQuickLoginRole(null);
    }
  }

  const busy = isSubmitting || quickLoginRole !== null;

  return (
    <div className="flex flex-col gap-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          action={
            <Link
              href="/forgot-password"
              className="text-[15px] font-semibold text-secondary underline underline-offset-3"
            >
              Forgot password?
            </Link>
          }
          {...register("password")}
        />
        <Button type="submit" size="xl" disabled={busy}>
          {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          Sign in
        </Button>
      </form>

      {SHOW_QUICK_LOGIN && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="pb-2 text-sm text-muted-foreground">Quick sign in, development only</legend>
          {QUICK_LOGIN_ROLES.map((role) => (
            <Button
              key={role}
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => onQuickLogin(role)}
              className="h-11 flex-1 rounded-[14px] bg-muted font-bold"
            >
              {quickLoginRole === role && <Loader2 className="animate-spin" aria-hidden="true" />}
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </Button>
          ))}
        </fieldset>
      )}
    </div>
  );
}
