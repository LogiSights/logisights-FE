"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { RolePicker } from "./role-picker";
import { errorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { homeForRole } from "@/lib/auth/roles";
import { MIN_PASSWORD_LENGTH, registerSchema, type RegisterValues } from "@/lib/auth/schemas";

export function RegisterForm() {
  const router = useRouter();
  const { register: createAccount } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "SENDER",
    },
  });

  async function onSubmit(values: RegisterValues) {
    try {
      const user = await createAccount(values);
      toast.success("Account created. Check your email to confirm your address.");
      router.push(homeForRole(user.role));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <RolePicker {...register("role")} />
      <Field
        id="fullName"
        label="Full name"
        autoComplete="name"
        placeholder="Amina Wanjiru"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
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
        id="phone"
        label="Phone number"
        type="tel"
        autoComplete="tel"
        placeholder="0712 345 678"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-3.5">
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
          error={errors.password?.message}
          {...register("password")}
        />
        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <Button type="submit" size="xl" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        Create account
      </Button>
    </form>
  );
}
