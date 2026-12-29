"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/auth/schemas";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit({ email }: ForgotPasswordValues) {
    try {
      await api("/auth/forgot-password", "POST", { email });
      setSentTo(email);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  if (sentTo) {
    return (
      <p role="status" className="rounded-[16px] bg-accent px-4 py-3.5 leading-relaxed">
        If <strong>{sentTo}</strong> has an account, a reset link is on its way. It works for one hour.
      </p>
    );
  }

  return (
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
      <Button type="submit" size="xl" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        Send reset link
      </Button>
    </form>
  );
}
