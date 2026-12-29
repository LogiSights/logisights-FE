"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CheckCircle2, CircleSlash, XCircle } from "lucide-react";
import { LoadState } from "@/components/shared/load-state";
import { BarList } from "@/components/shared/bar-list";
import { Stats } from "@/components/shared/stats";
import { buttonVariants } from "@/components/ui/button";
import { fillTrend, groupStatuses } from "@/lib/admin/stats";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS } from "@/lib/labels";
import { DispatchHero } from "./dispatch-hero";
import type {
  AdminSummary,
  CityVolume,
  ServiceHealth,
  StatusCount,
  TrendPoint,
  User,
} from "@/types/models";

const REFRESH_MS = 60_000;
const TREND_DAYS = 30;

const SERVICE_STATES = {
  OPERATIONAL: { label: "Working", icon: CheckCircle2, color: "text-success" },
  DEGRADED: { label: "Limited", icon: AlertTriangle, color: "text-warning" },
  DOWN: { label: "Down", icon: XCircle, color: "text-destructive" },
  NOT_CONFIGURED: { label: "Not set up", icon: CircleSlash, color: "text-muted-foreground" },
};

const shortDay = (day: unknown) => format(parseISO(String(day)), "d MMM");

const CHART_TOOLTIP_STYLE = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-element)",
  fontSize: 12,
  color: "var(--popover-foreground)",
};

export function AdminDashboard() {
  const summary = useApi<AdminSummary>("/admin/stats/summary", REFRESH_MS);
  const trend = useApi<TrendPoint[]>(`/admin/stats/delivery-trend?days=${TREND_DAYS}`, REFRESH_MS);
  const statuses = useApi<StatusCount[]>("/admin/stats/status-breakdown", REFRESH_MS);
  const cities = useApi<CityVolume[]>("/admin/stats/top-cities", REFRESH_MS);
  const health = useApi<ServiceHealth[]>("/admin/health", REFRESH_MS);
  const users = useApi<User[]>("/admin/users", REFRESH_MS);
  const toApprove = users.data?.filter((user) => user.status === "PENDING").length ?? 0;

  const parts = [summary, trend, statuses, cities, health];
  if (!summary.data || !trend.data || !statuses.data || !cities.data || !health.data) {
    return (
      <LoadState
        error={parts.find((part) => part.error)?.error}
        onRetry={() => parts.forEach((part) => part.reload())}
      />
    );
  }

  const deliveryTrend = fillTrend(trend.data, TREND_DAYS);
  const statusBreakdown = groupStatuses(statuses.data);
  const topCities = cities.data.map(({ city, volume }) => ({ label: CITY_LABELS[city], value: volume }));

  return (
    <div className="flex flex-col gap-6">
      <DispatchHero />

      {toApprove > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-accent px-5 py-4 text-accent-foreground">
          <span className="text-[15px] font-semibold">
            {toApprove === 1 ? "1 new account needs" : `${toApprove} new accounts need`} your approval.
          </span>
          <Link href="/admin/users" className={buttonVariants()}>
            Check accounts
          </Link>
        </div>
      )}

      <Stats
        items={[
          { label: "Parcels today", value: summary.data.parcelsToday },
          { label: "Revenue today (Ksh)", value: summary.data.revenueToday },
          { label: "Active drivers", value: summary.data.activeDrivers },
          { label: "Total users", value: summary.data.totalUsers },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[var(--radius-card)] bg-card p-5 lg:col-span-2">
          <h2 className="mb-3 font-heading text-base font-bold">Deliveries (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={deliveryTrend} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="deliveriesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="day" tickFormatter={shortDay} minTickGap={24} tickLine={false} axisLine={false} fontSize={13} stroke="var(--muted-foreground)" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={13} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} labelFormatter={shortDay} />
              <Area
                type="monotone"
                dataKey="deliveries"
                name="Deliveries"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#deliveriesFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-[var(--radius-card)] bg-card p-5">
          <h2 className="mb-3 font-heading text-base font-bold">Parcels by status</h2>
          <BarList items={statusBreakdown} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[var(--radius-card)] bg-card p-5 lg:col-span-2">
          <h2 className="mb-3 font-heading text-base font-bold">Parcels by destination</h2>
          <BarList items={topCities} />
        </div>

        <div className="rounded-[var(--radius-card)] bg-card p-5">
          <h2 className="mb-3 font-heading text-base font-bold">System health</h2>
          <ul className="flex flex-col gap-3">
            {health.data.map(({ name, status, detail }) => {
              const { label, icon: Icon, color } = SERVICE_STATES[status];
              return (
                <li key={name} className="flex items-start gap-2 text-sm">
                  <Icon size={16} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
                  <span className="flex flex-col">
                    {name}
                    <span className="text-sm text-muted-foreground">
                      {label}. {detail}.
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
