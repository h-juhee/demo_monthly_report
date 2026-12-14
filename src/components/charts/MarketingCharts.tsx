import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";
import type { AgeBand, KpiCompare, MarketingChannel } from "@/types/marketing";
import { BRAND, SIGNAL, SEQ } from "@/components/ui/theme";
const axisStyle = { fontSize: 12, fill: BRAND.sub };
const gridStroke = "#EDE6DE";
function Box({
  height = 264,
  children,
}: {
  height?: number;
  children: React.ReactElement;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}
export function ChannelCompareChart({
  data,
  prevLabel,
  currLabel,
  unit = "%",
  prevColor = BRAND.tan,
  currColor = BRAND.brown,
}: {
  data: {
    name: string;
    prev: number;
    curr: number;
  }[];
  prevLabel: string;
  currLabel: string;
  unit?: string;
  prevColor?: string;
  currColor?: string;
}) {
  const shortName = (n: string) =>
    n.replace(/^네이버\s*/, "").replace("플레이스", "플레이스") || n;
  const top = data.slice(0, 5).map((c) => ({ ...c, short: shortName(c.name) }));
  const fmt = (v: number) => `${v}${unit}`;
  return (
    <Box height={260}>
      <BarChart data={top} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="short"
          tick={{ fontSize: 12, fill: BRAND.sub }}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
          interval={0}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={36}
          tickFormatter={fmt}
          allowDecimals={false}
        />
        <Tooltip
          formatter={(v: number, n) => [
            fmt(v),
            n === "prev" ? prevLabel : currLabel,
          ]}
        />
        <Legend
          formatter={(v) => (v === "prev" ? prevLabel : currLabel)}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="prev" fill={prevColor} radius={[3, 3, 0, 0]} />
        <Bar dataKey="curr" fill={currColor} radius={[3, 3, 0, 0]} />
      </BarChart>
    </Box>
  );
}
export function StatDonut({
  total,
  totalSuffix = "건",
  centerLabel,
  segments,
}: {
  total: number;
  totalSuffix?: string;
  centerLabel?: string;
  segments: {
    name: string;
    value: number;
    color: string;
  }[];
}) {
  const data = segments.filter((s) => s.value > 0);
  const sum = data.reduce((s, d) => s + d.value, 0) || 1;
  const pcts = data.map((s) => (s.value / sum) * 100);
  const offsets = pcts.map((_, i) =>
    pcts.slice(0, i).reduce((a, b) => a + b, 0),
  );
  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0" style={{ width: 128, height: 128 }}>
        <svg
          width="128"
          height="128"
          viewBox="0 0 36 36"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx="18"
            cy="18"
            r="15.9155"
            fill="none"
            stroke="var(--color-surface-alt)"
            strokeWidth="3.6"
          />
          {data.map((s, i) => (
            <circle
              key={s.name}
              className="donut-seg"
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke={s.color}
              strokeWidth="3.6"
              strokeLinecap="butt"
              strokeDasharray={`${pcts[i]} ${100 - pcts[i]}`}
              strokeDashoffset={-offsets[i]}
              style={{ animationDelay: `${0.12 + i * 0.14}s` }}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {centerLabel && (
            <span className="text-[10px] text-[var(--color-text-faint)]">
              {centerLabel}
            </span>
          )}
          <span className="tnum text-[23px] font-black leading-none text-[var(--color-text)]">
            {total.toLocaleString("ko-KR")}
          </span>
          <span className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
            {totalSuffix}
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {segments.map((s) => (
          <div key={s.name} className="flex items-center gap-2 text-[12.5px]">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: s.color }}
            />
            <span className="truncate text-[var(--color-text-muted)]">
              {s.name}
            </span>
            <span className="tnum ml-auto shrink-0 font-bold text-[var(--color-text)]">
              {s.value.toLocaleString("ko-KR")}
            </span>
            <span className="tnum w-9 shrink-0 text-right text-[11px] text-[var(--color-text-faint)]">
              {(() => {
                const p = Math.round((s.value / sum) * 100);
                return p >= 100 ? "전체" : `${p}%`;
              })()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export function ChannelDonut({ channels }: { channels: MarketingChannel[] }) {
  const data = channels.filter((c) => c.pct > 0);
  return (
    <Box height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="pct"
          nameKey="name"
          innerRadius={56}
          outerRadius={92}
          paddingAngle={2}
          startAngle={90}
          endAngle={-270}
        >
          {data.map((c, i) => (
            <Cell key={c.name} fill={SEQ[i % SEQ.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(v: number, n) => [`${v}%`, String(n)]} />
        <Legend
          formatter={(value) =>
            `${value} ${data.find((c) => c.name === value)?.pct ?? 0}%`
          }
          wrapperStyle={{ fontSize: 11 }}
        />
      </PieChart>
    </Box>
  );
}
export function AgeGenderChart({ byAge }: { byAge: AgeBand[] }) {
  const data = byAge.filter((b) => b.male + b.female > 0);
  return (
    <Box height={260}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="age"
          tick={{ fontSize: 11, fill: BRAND.sub }}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
          interval={0}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={32}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          formatter={(v: number, n) => [
            `${v}%`,
            n === "male" ? "남성" : "여성",
          ]}
        />
        <Legend
          formatter={(v) => (v === "male" ? "남성" : "여성")}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="male" fill={BRAND.brown} radius={[3, 3, 0, 0]} />
        <Bar dataKey="female" fill={SIGNAL.positive} radius={[3, 3, 0, 0]} />
      </BarChart>
    </Box>
  );
}
export function HBarChart({
  data,
  unit = "",
  color = BRAND.brown,
}: {
  data: {
    label: string;
    value: number;
  }[];
  unit?: string;
  color?: string;
}) {
  const rows = data.filter((d) => d.value > 0).slice(0, 8);
  return (
    <Box height={Math.max(180, rows.length * 36)}>
      <BarChart
        data={rows}
        layout="vertical"
        margin={{ top: 4, right: 44, left: 8, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          horizontal={false}
        />
        <XAxis
          type="number"
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}${unit}`}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fontSize: 11, fill: BRAND.sub }}
          tickLine={false}
          axisLine={false}
          width={120}
        />
        <Tooltip formatter={(v: number) => [`${v}${unit}`, ""]} />
        <Bar dataKey="value" fill={color} radius={[0, 3, 3, 0]}>
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v: number) => `${v}${unit}`}
            style={{ fontSize: 10, fill: BRAND.sub }}
          />
        </Bar>
      </BarChart>
    </Box>
  );
}
export function BookingCompareChart({
  kpis,
  prevLabel,
  currLabel,
}: {
  kpis: KpiCompare[];
  prevLabel: string;
  currLabel: string;
}) {
  const keys = [
    "bookingInflow",
    "bookingRequest",
    "bookingConfirmed",
    "bookingCompleted",
  ];
  const data = kpis
    .filter((k) => keys.includes(k.key))
    .map((k) => ({
      label: k.label.replace("예약 ", ""),
      prev: k.prev ?? 0,
      curr: k.curr ?? 0,
    }));
  return (
    <Box height={260}>
      <BarChart data={data} margin={{ top: 16, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: BRAND.sub }}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
          interval={0}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={32}
          allowDecimals={false}
        />
        <Tooltip
          formatter={(v: number, n) => [
            `${v}건`,
            n === "prev" ? prevLabel : currLabel,
          ]}
        />
        <Legend
          formatter={(v) => (v === "prev" ? prevLabel : currLabel)}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="prev" fill={BRAND.tan} radius={[3, 3, 0, 0]}>
          <LabelList
            dataKey="prev"
            position="top"
            style={{ fontSize: 10, fill: BRAND.sub }}
          />
        </Bar>
        <Bar dataKey="curr" fill={SIGNAL.positive} radius={[3, 3, 0, 0]}>
          <LabelList
            dataKey="curr"
            position="top"
            style={{ fontSize: 10, fill: SIGNAL.positive, fontWeight: 700 }}
          />
        </Bar>
      </BarChart>
    </Box>
  );
}
