import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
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
import type {
  ChannelMixPoint,
  MonthlyPoint,
  TreatmentMixPoint,
  TreatmentSeries,
} from "@/types/report";
import {
  BRAND,
  CHANNEL_COLORS,
  SIGNAL,
  TREATMENT_BAR,
  TREATMENT_HIGHLIGHT,
} from "@/components/ui/theme";
import { pct, wonShort, num } from "@/lib/format";
const axisStyle = { fontSize: 12, fill: BRAND.sub };
const gridStroke = "#EDE6DE";
function makeYearFmt(
  monthly: {
    month: string;
  }[],
) {
  return (iso: string) => {
    const idx = monthly.findIndex((m) => m.month === iso);
    const prev = idx > 0 ? monthly[idx - 1] : null;
    const yr = iso.slice(0, 4);
    const mo = Number(iso.slice(5, 7));
    if (idx === 0 || (prev && prev.month.slice(0, 4) !== yr)) {
      return `${yr.slice(2)}.${mo}월`;
    }
    return `${mo}월`;
  };
}
function ChartBox({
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
export function RevenueTrendChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const yearFmt = makeYearFmt(monthly);
  return (
    <ChartBox>
      <AreaChart
        data={monthly}
        margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
      >
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BRAND.brown} stopOpacity={0.35} />
            <stop offset="100%" stopColor={BRAND.brown} stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tickFormatter={yearFmt}
          tick={axisStyle}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(v) => wonShort(Number(v))}
        />
        <Tooltip
          formatter={(v: number) => [wonShort(v), "매출"]}
          labelFormatter={yearFmt}
          labelStyle={{ color: BRAND.text }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke={BRAND.brown}
          strokeWidth={2.5}
          fill="url(#revFill)"
          dot={{ r: 3, fill: BRAND.brown }}
        />
      </AreaChart>
    </ChartBox>
  );
}
export function NewVsReturningChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const yearFmt = makeYearFmt(monthly);
  return (
    <ChartBox>
      <BarChart
        data={monthly}
        margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tickFormatter={yearFmt}
          tick={axisStyle}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
        />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={36} />
        <Tooltip
          formatter={(v: number, n) => [
            num(v) + "명",
            n === "newPatients" ? "신환" : "구환",
          ]}
          labelFormatter={yearFmt}
        />
        <Legend
          formatter={(v) => (v === "newPatients" ? "신환" : "구환")}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Bar
          dataKey="returning"
          stackId="a"
          fill={BRAND.tan}
          radius={[0, 0, 0, 0]}
        />
        <Bar
          dataKey="newPatients"
          stackId="a"
          fill={BRAND.brown}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartBox>
  );
}
export function ChannelMixChart({
  channelMix,
}: {
  channelMix: ChannelMixPoint[];
}) {
  const active = channelMix.filter((c) => c.newPatients > 0);
  return (
    <ChartBox height={250}>
      <PieChart>
        <Pie
          data={active}
          dataKey="newPatients"
          nameKey="bucket"
          innerRadius={58}
          outerRadius={92}
          paddingAngle={2}
          startAngle={90}
          endAngle={-270}
        >
          {active.map((c) => (
            <Cell
              key={c.bucket}
              fill={CHANNEL_COLORS[c.bucket] ?? BRAND.beige}
            />
          ))}
        </Pie>
        <Tooltip formatter={(v: number, n) => [`${num(v)}명`, String(n)]} />
        <Legend
          formatter={(value) => {
            const item = active.find((c) => c.bucket === value);
            return `${value} ${item ? pct(item.share) : ""}`;
          }}
          wrapperStyle={{ fontSize: 12 }}
        />
      </PieChart>
    </ChartBox>
  );
}
export function DigitalGrowthChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const yearFmt = makeYearFmt(monthly);
  const vals = monthly.map((m) => m.naverNew ?? 0);
  const maxVal = Math.max(...vals);
  const minVal = Math.min(...vals);
  const lastIdx = monthly.length - 1;
  const showLabel = (entry: MonthlyPoint, idx: number) => {
    const v = entry.naverNew ?? 0;
    return idx === 0 || idx === lastIdx || v === maxVal || v === minVal
      ? String(v)
      : "";
  };
  return (
    <ChartBox height={220}>
      <LineChart
        data={monthly}
        margin={{ top: 16, right: 16, left: 4, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tickFormatter={yearFmt}
          tick={axisStyle}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={32}
          allowDecimals={false}
        />
        <Tooltip
          formatter={(v: number) => [`${num(v)}명`, "네이버 검색 신환"]}
          labelFormatter={yearFmt}
        />
        <Line
          type="monotone"
          dataKey="naverNew"
          stroke={SIGNAL.positive}
          strokeWidth={3}
          dot={{ r: 4, fill: SIGNAL.positive }}
        >
          <LabelList
            content={(props) => {
              const { x, y, index } = props as {
                x: number;
                y: number;
                value: number;
                index: number;
              };
              const label = showLabel(monthly[index], index);
              if (!label) return null;
              return (
                <text
                  x={x}
                  y={(y as number) - 6}
                  textAnchor="middle"
                  style={{
                    fontSize: 11,
                    fill: SIGNAL.positive,
                    fontWeight: 700,
                  }}
                >
                  {label}
                </text>
              );
            }}
          />
        </Line>
      </LineChart>
    </ChartBox>
  );
}
const TREND_COLORS = ["#B8924A", "#1F7A6D", "#B4541F", "#4A3F35", "#7A6A5A"];
export function TreatmentTrendChart({ series }: { series: TreatmentSeries[] }) {
  if (series.length === 0) return null;
  const shown = series
    .filter((s) => s.key !== "보험")
    .sort((a, b) => b.totalPatients - a.totalPatients)
    .slice(0, 4);
  const list = shown.length ? shown : series.slice(0, 4);
  const months = series[0].points.map((p) => p.month);
  const yearFmt = makeYearFmt(series[0].points);
  const data = months.map((month, i) => {
    const row: Record<string, number | string> = { month };
    for (const s of list) row[s.label] = s.points[i]?.patients ?? 0;
    return row;
  });
  return (
    <ChartBox height={260}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tickFormatter={yearFmt}
          tick={axisStyle}
          tickLine={false}
          axisLine={{ stroke: gridStroke }}
        />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={32}
          allowDecimals={false}
        />
        <Tooltip
          formatter={(v: number, n) => [`${num(v)}명`, String(n)]}
          labelFormatter={yearFmt}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {list.map((s, i) => {
          const hl = s.key === "임플란트";
          return (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.label}
              stroke={
                hl
                  ? TREATMENT_HIGHLIGHT
                  : TREND_COLORS[(i + 1) % TREND_COLORS.length]
              }
              strokeWidth={hl ? 3.5 : 2}
              dot={{ r: hl ? 3 : 2 }}
            />
          );
        })}
      </LineChart>
    </ChartBox>
  );
}
export function TreatmentRevenueChart({
  treatmentMix,
}: {
  treatmentMix: TreatmentMixPoint[];
}) {
  const data = treatmentMix.filter((t) => t.amount > 0).slice(0, 6);
  return (
    <ChartBox height={Math.max(180, data.length * 38)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 48, left: 8, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={gridStroke}
          horizontal={false}
        />
        <XAxis
          type="number"
          tickFormatter={(v) => pct(Number(v))}
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          domain={[0, (dm: number) => Math.ceil(dm * 10) / 10]}
          tickCount={5}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={72}
        />
        <Tooltip formatter={(v: number) => [pct(v), "매출 비중"]} />
        <Bar dataKey="amountRatio" radius={[0, 4, 4, 0]}>
          {data.map((t) => (
            <Cell
              key={t.key}
              fill={t.key === "임플란트" ? TREATMENT_HIGHLIGHT : TREATMENT_BAR}
            />
          ))}
          <LabelList
            dataKey="amountRatio"
            position="right"
            formatter={(v: number) => pct(v)}
            style={{ fontSize: 11, fill: BRAND.sub }}
          />
        </Bar>
      </BarChart>
    </ChartBox>
  );
}
