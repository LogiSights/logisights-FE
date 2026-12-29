"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { ChoicePicker } from "./choice-picker";
import { errorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { safeReturnUrl } from "@/lib/auth/return-url";
import { homeForRole } from "@/lib/auth/roles";
import { CITY_LABELS } from "@/lib/labels";
import { MIN_PASSWORD_LENGTH, registerSchema, type RegisterValues } from "@/lib/auth/schemas";

const ROLE_OPTIONS = { SENDER: "Send parcels", DRIVER: "Drive", PICKUP: "Run a pickup point" };

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: createAccount } = useAuth();

  const {
    register,
    handleSubmit,
    control,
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

  const role = useWatch({ control, name: "role" });

  async function onSubmit(values: RegisterValues) {
    try {
      const user = await createAccount(values);
      if (user.status === "PENDING") {
        router.push("/register/waiting");
        return;
      }
      toast.success("Account created. Check your email to confirm your address.");
      const returnUrl = user.role === "SENDER" ? safeReturnUrl(searchParams.get("returnUrl")) : null;
      router.push(returnUrl ?? homeForRole(user.role));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <ChoicePicker legend="What will you use LogiSight for?" options={ROLE_OPTIONS} {...register("role")} />
      {role === "DRIVER" && (
        <ChoicePicker
          legend="Where will you collect parcels?"
          options={CITY_LABELS}
          error={errors.baseCity?.message}
          {...register("baseCity")}
        />
      )}
      {role !== "SENDER" && (
        <p className="rounded-[14px] bg-accent px-4 py-3">
          We check new {role === "DRIVER" ? "drivers" : "pickup agents"} first. We email you when you can sign in.
        </p>
      )}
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
