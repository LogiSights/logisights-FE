"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch, Controller, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChoicePicker } from "@/components/auth/choice-picker";
import { api, errorMessage } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { ksh } from "@/lib/money";
import { CITY_LABELS, PARCEL_TYPE_LABELS } from "@/lib/labels";
import { parcelPrice } from "@/lib/sender/prices";
import { readBookingStart } from "@/lib/sender/booking-start";
import {
  bookingSchema,
  PARCEL_SIZES,
  toBookingRequest,
  type BookingValues,
} from "@/lib/sender/schemas";
import { cn } from "@/lib/utils";
import type { Parcel, PickupPoint, PriceList } from "@/types/models";
import { PaymentPanel } from "./payment-panel";

const STEPS = ["Parcel details", "Recipient", "Review", "Pay"] as const;
const REVIEW_STEP = 2;
const PAY_STEP = 3;

const STEP_FIELDS: Record<number, (keyof BookingValues)[]> = {
  0: ["originCity", "weight", "size", "type"],
  1: ["recipientName", "recipientPhone", "recipientEmail", "city", "pickupPointId", "address"],
};

const SIZE_LABELS = Object.fromEntries(
  Object.entries(PARCEL_SIZES).map(([value, { label }]) => [value, label])
);

function SelectField({
  control,
  name,
  label,
  options,
  onChanged,
}: {
  control: Control<BookingValues>;
  name: "originCity" | "city" | "size" | "type" | "pickupPointId";
  label: string;
  options: Record<string, string>;
  onChanged?: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select
            items={options}
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value);
              onChanged?.();
            }}
          >
            <SelectTrigger id={name} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(options).map(([value, text]) => (
                <SelectItem key={value} value={value}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}

export function BookingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [booked, setBooked] = useState<Parcel | null>(null);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      originCity: "NAIROBI",
      weight: 1,
      size: "SMALL",
      type: "STANDARD",
      recipientName: "",
      recipientPhone: "",
      recipientEmail: "",
      city: "NAIROBI",
      pickupPointId: "",
      address: "",
      feePayer: "SENDER",
      goodsAmount: "",
      ...readBookingStart(searchParams),
    },
  });

  const values = useWatch({ control }) as BookingValues;
  const { data: pickupPoints, error: pickupPointsError } = useApi<PickupPoint[]>(
    `/pickup-points?city=${values.city}`
  );
  const { data: prices } = useApi<PriceList>("/public/prices");
  const costKes = prices && parcelPrice(prices, values.originCity, values.city, values.weight);
  const goodsKes = Number(values.goodsAmount) || 0;
  const pickupPoint = pickupPoints?.find((point) => point.id === values.pickupPointId);
  const pickupPointAddress = pickupPoint && `${pickupPoint.name}, ${pickupPoint.address}`;
  const deliveryOptions = {
    "": "Deliver to an address",
    ...Object.fromEntries(
      (pickupPoints ?? []).map((point) => [point.id, `Collect at ${point.name}`])
    ),
  };

  async function handleNext() {
    const valid = await trigger(STEP_FIELDS[step]);
    if (valid) setStep((current) => Math.min(current + 1, REVIEW_STEP));
  }

  function handleBack() {
    setStep((current) => Math.max(current - 1, 0));
  }

  async function onSubmit(submitted: BookingValues) {
    try {
      const parcel = await api<Parcel>(
        "/parcels",
        "POST",
        toBookingRequest(submitted, pickupPointAddress)
      );
      if (parcel.ready) {
        toast.success(`${parcel.trackingId} is booked. We are finding a driver to collect it.`);
        router.push(`/sender/track/${parcel.trackingId}`);
        return;
      }
      setBooked(parcel);
      setStep(PAY_STEP);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-[25px] leading-tight font-extrabold tracking-tight">Book a parcel</h1>

      <ol className="flex items-center gap-2">
        {STEPS.map((label, index) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold",
                index < step
                  ? "border-primary bg-primary text-primary-foreground"
                  : index === step
                    ? "border-primary text-primary"
                    : "border-border text-muted-foreground"
              )}
            >
              {index < step ? <CheckCircle2 size={14} aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                "hidden text-sm sm:inline",
                index === step ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {index < STEPS.length - 1 && (
              <span className={cn("h-0.5 flex-1", index < step ? "bg-primary" : "bg-border")} />
            )}
          </li>
        ))}
      </ol>

      {booked ? (
        <div className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-card p-4 sm:p-6">
          <p role="status" className="text-sm">
            Parcel <span className="font-semibold">{booked.trackingId}</span> is booked. We collect
            it once it is paid.
          </p>
          <PaymentPanel
            parcel={booked}
            onPaid={() => router.push(`/sender/track/${booked.trackingId}`)}
          />
          <Button variant="ghost" nativeButton={false} render={<Link href="/sender" />}>
            Pay later
          </Button>
        </div>
      ) : (
        <form
          noValidate
          // Enter in a field moves to the next step instead of booking early.
          onSubmit={(event) => {
            if (step === REVIEW_STEP) return handleSubmit(onSubmit)(event);
            event.preventDefault();
            return handleNext();
          }}
          className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-card p-4 sm:p-6"
        >
          {step === 0 && (
            <>
              <SelectField
                control={control}
                name="originCity"
                label="Sending from"
                options={CITY_LABELS}
              />
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="any"
                  min="0.1"
                  {...register("weight", { valueAsNumber: true })}
                />
                {errors.weight && (
                  <p className="text-sm text-destructive">{errors.weight.message}</p>
                )}
              </div>
              <SelectField
                control={control}
                name="size"
                label="Package size"
                options={SIZE_LABELS}
              />
              <SelectField
                control={control}
                name="type"
                label="Parcel type"
                options={PARCEL_TYPE_LABELS}
              />
            </>
          )}

          {step === 1 && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="recipientName">Recipient name</Label>
                <Input id="recipientName" {...register("recipientName")} />
                {errors.recipientName && (
                  <p className="text-sm text-destructive">{errors.recipientName.message}</p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="recipientPhone">Recipient phone</Label>
                <Input id="recipientPhone" type="tel" {...register("recipientPhone")} />
                {errors.recipientPhone && (
                  <p className="text-sm text-destructive">{errors.recipientPhone.message}</p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="recipientEmail">Recipient email (optional)</Label>
                <Input id="recipientEmail" type="email" {...register("recipientEmail")} />
                {errors.recipientEmail && (
                  <p className="text-sm text-destructive">{errors.recipientEmail.message}</p>
                )}
              </div>
              <SelectField
                control={control}
                name="city"
                label="Sending to"
                options={CITY_LABELS}
                onChanged={() => setValue("pickupPointId", "")}
              />
              <SelectField
                control={control}
                name="pickupPointId"
                label="How the recipient gets it"
                options={deliveryOptions}
              />
              {pickupPointsError && (
                <p className="text-sm text-muted-foreground">
                  Pickup points could not be loaded. You can still deliver to an address.
                </p>
              )}
              {!values.pickupPointId && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="address">Delivery address</Label>
                  <Input id="address" {...register("address")} />
                  {errors.address && (
                    <p className="text-sm text-destructive">{errors.address.message}</p>
                  )}
                </div>
              )}
            </>
          )}

          {step === REVIEW_STEP && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-[var(--radius-element)] bg-muted p-3">
                <span className="text-sm text-muted-foreground">Cost</span>
                <span className="font-heading text-base font-semibold">
                  {costKes ? ksh(costKes) : "Shown before you pay"}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Route</dt>
                <dd>
                  {CITY_LABELS[values.originCity]} to {CITY_LABELS[values.city]}
                </dd>
                <dt className="text-muted-foreground">Recipient</dt>
                <dd>{values.recipientName}</dd>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{values.recipientPhone}</dd>
                <dt className="text-muted-foreground">
                  {pickupPoint ? "Pickup point" : "Address"}
                </dt>
                <dd>{pickupPointAddress ?? values.address}</dd>
                <dt className="text-muted-foreground">Weight</dt>
                <dd>{values.weight} kg</dd>
                <dt className="text-muted-foreground">Size</dt>
                <dd>{SIZE_LABELS[values.size]}</dd>
                <dt className="text-muted-foreground">Type</dt>
                <dd>{PARCEL_TYPE_LABELS[values.type]}</dd>
              </dl>
              <ChoicePicker
                legend="Who pays for the delivery?"
                options={{ SENDER: "I pay now", RECIPIENT: "They pay on delivery" }}
                {...register("feePayer")}
              />
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="goodsAmount">Price of the goods, if we should collect it (Ksh, optional)</Label>
                <Input id="goodsAmount" inputMode="numeric" placeholder="0" {...register("goodsAmount")} />
                {errors.goodsAmount && (
                  <p className="text-sm text-destructive">{errors.goodsAmount.message}</p>
                )}
              </div>
              {costKes && (values.feePayer === "RECIPIENT" || goodsKes > 0) && !errors.goodsAmount && (
                <p role="status" className="rounded-[var(--radius-element)] bg-accent p-3 text-sm text-accent-foreground">
                  {values.recipientName} pays {ksh(goodsKes + (values.feePayer === "RECIPIENT" ? costKes : 0))} on
                  delivery, in cash or by M-Pesa.
                  {goodsKes > 0 && ` We then owe you ${ksh(goodsKes)}.`}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              disabled={step === 0 || isSubmitting}
              className="gap-1.5"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </Button>
            {step < REVIEW_STEP ? (
              <Button key="next" type="submit" className="gap-1.5">
                Next
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            ) : (
              <Button key="book" type="submit" disabled={isSubmitting} className="gap-1.5">
                {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                Book parcel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
