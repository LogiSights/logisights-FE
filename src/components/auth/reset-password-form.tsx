"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";
import { MIN_PASSWORD_LENGTH, resetPasswordSchema, type ResetPasswordValues } from "@/lib/auth/schemas";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit({ password }: ResetPasswordValues) {
    try {
      await api("/auth/reset-password", "POST", { token, newPassword: password });
      toast.success("Password changed. Sign in with the new one.");
      router.replace("/login");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Field
        id="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
        error={errors.password?.message}
        {...register("password")}
      />
      <Field
        id="confirmPassword"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" size="xl" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        Change password
      </Button>
    </form>
  );
}
