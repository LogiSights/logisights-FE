"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, CircleSlash, XCircle } from "lucide-react";
import { LoadState } from "@/components/shared/load-state";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { fillTrend, groupStatuses } from "@/lib/admin/stats";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS } from "@/lib/labels";
import type {
  AdminParcelPage,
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
  const waiting = useApi<AdminParcelPage>("/admin/parcels?needsDriver=true&size=1", REFRESH_MS);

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
  const topCities = cities.data.map(({ city, volume }) => ({ city: CITY_LABELS[city], volume }));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-xl font-semibold">Overview</h1>

      {toApprove > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-warning/30 bg-warning/10 p-4 text-sm">
          <span>{toApprove === 1 ? "1 new account needs" : `${toApprove} new accounts need`} your approval.</span>
          <Button size="sm" nativeButton={false} render={<Link href="/admin/users" />}>
            Check accounts
          </Button>
        </div>
      )}

      {waiting.data && waiting.data.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-warning/30 bg-warning/10 p-4 text-sm">
          <span>
            {waiting.data.total === 1
              ? "1 paid parcel needs a driver."
              : `${waiting.data.total} paid parcels need a driver.`}
          </span>
          <Button size="sm" nativeButton={false} render={<Link href="/admin/parcels" />}>
            Assign drivers
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard stat={{ label: "Total users", value: summary.data.totalUsers, icon: "Users" }} />
        <StatCard stat={{ label: "Active drivers", value: summary.data.activeDrivers, icon: "Truck" }} />
        <StatCard stat={{ label: "Parcels today", value: summary.data.parcelsToday, icon: "ClipboardList" }} />
        <StatCard stat={{ label: "Revenue today (Ksh)", value: summary.data.revenueToday, icon: "Wallet" }} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-border bg-card p-4 lg:col-span-2">
          <h2 className="mb-3 font-heading text-sm font-semibold">Deliveries (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={deliveryTrend} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="deliveriesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="day" tickFormatter={shortDay} minTickGap={24} tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} labelFormatter={shortDay} />
              <Area
                type="monotone"
                dataKey="deliveries"
                name="Deliveries"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#deliveriesFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-[var(--radius-card)] border border-border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Status breakdown</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Pie
                data={statusBreakdown}
                dataKey="value"
                nameKey="label"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={2}
              >
                {statusBreakdown.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {statusBreakdown.map((entry) => (
              <li key={entry.label} className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                {entry.label} ({entry.value})
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-border bg-card p-4 lg:col-span-2">
          <h2 className="mb-3 font-heading text-sm font-semibold">Parcels by destination</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topCities} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="city" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="volume" name="Parcels" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-[var(--radius-card)] border border-border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">System health</h2>
          <ul className="flex flex-col gap-3">
            {health.data.map(({ name, status, detail }) => {
              const { label, icon: Icon, color } = SERVICE_STATES[status];
              return (
                <li key={name} className="flex items-start gap-2 text-sm">
                  <Icon size={16} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
                  <span className="flex flex-col">
                    {name}
                    <span className="text-xs text-muted-foreground">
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
