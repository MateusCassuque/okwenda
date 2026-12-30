"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getStatusMeta } from "@/lib/constants";
import type { DashboardStats } from "@/types";

const AXIS = { fontSize: 11, fill: "#64748b", fontFamily: "var(--font-sans)" } as const;

const TOOLTIP_STYLE = {
  borderRadius: 14,
  border: "1px solid rgba(7,28,51,0.08)",
  boxShadow: "0 18px 50px -24px rgba(7,28,51,0.28)",
  fontSize: 12.5,
  fontFamily: "var(--font-sans)",
  padding: "10px 14px",
} as const;

export function DailyLeadsChart({ daily }: { daily: DashboardStats["daily"] }) {
  return (
    <div className="h-[260px] w-full" role="img" aria-label="Gráfico de leads recebidas nos últimos 14 dias">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="fillLeads" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C6FE8" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#0C6FE8" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="fillConvertidas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F29F05" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#F29F05" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(7,28,51,0.08)" vertical={false} />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={18} />
          <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ fontWeight: 700, color: "#071C33", marginBottom: 2 }}
            formatter={(value: number, name: string) => [
              value,
              name === "convertidas" ? "Convertidas" : "Leads recebidas",
            ]}
          />
          <Area
            type="monotone"
            dataKey="count"
            name="count"
            stroke="#0C6FE8"
            strokeWidth={2.4}
            fill="url(#fillLeads)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
          />
          <Area
            type="monotone"
            dataKey="convertidas"
            name="convertidas"
            stroke="#F29F05"
            strokeWidth={2}
            fill="url(#fillConvertidas)"
            activeDot={{ r: 3.5, strokeWidth: 2, stroke: "#fff" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusBarChart({ byStatus }: { byStatus: DashboardStats["byStatus"] }) {
  const data = byStatus.map((item) => ({ ...item, fill: getStatusMeta(item.status).hex }));
  return (
    <div className="h-[260px] w-full" role="img" aria-label="Gráfico de leads por estado do pipeline">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 18, left: 4, bottom: 0 }} barSize={16}>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(7,28,51,0.08)" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ ...AXIS, fontSize: 11.5 }}
            tickLine={false}
            axisLine={false}
            width={104}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ fill: "rgba(7,28,51,0.04)" }}
            formatter={(value: number) => [value, "Leads"]}
          />
          <Bar dataKey="count" radius={[0, 8, 8, 0]}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
