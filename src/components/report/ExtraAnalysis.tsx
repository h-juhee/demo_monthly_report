import { memo } from "react";
import {
  ResponsiveContainer,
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
import type { GenericTable, GenericSeries } from "@/types/generic";
import { groupGenericByTitle } from "@/lib/parse/genericTable";
import { SectionTitle, Panel } from "@/components/ui/Primitives";
import { num, pct, wonShort, wonFull } from "@/lib/format";
import { shortMonthLabel } from "@/lib/parse/number";
const BROWN = "#4A3F35";
const PALETTE = [
  "#4A3F35",
  "#B8924A",
  "#1F7A6D",
  "#A6907C",
  "#B4541F",
  "#7A6A5A",
  "#3C7D9E",
  "#8A6D3B",
];
const grid = "#EDE6DE";
const axis = { fontSize: 12, fill: "#7A6A5A" };
function fmtVal(v: number | null, s: GenericSeries): string {
  if (v === null || !Number.isFinite(v)) return "-";
  if (s.isPercent) return pct(v, v < 0.1 ? 1 : 0);
  if (s.unit === "원") return wonFull(v);
  return num(v) + (s.unit && s.unit !== "원" ? s.unit : "");
}
function fmtAxis(v: number, s: GenericSeries): string {
  if (s.isPercent) return pct(v);
  if (s.unit === "원") return wonShort(v);
  return num(v);
}
function ChartBox({
  height = 260,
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
const unitCat = (s: GenericSeries): "money" | "percent" | "count" =>
  s.unit === "원" ? "money" : s.isPercent ? "percent" : "count";
function GenericChart({ t }: { t: GenericTable }) {
  const cats = t.series.map(unitCat);
  const order: Array<"count" | "percent" | "money"> = [
    "count",
    "percent",
    "money",
  ];
  const dom = order
    .filter((c) => cats.includes(c))
    .sort(
      (a, b) =>
        cats.filter((x) => x === b).length - cats.filter((x) => x === a).length,
    )[0];
  const chartIdx = t.series.map((_, i) => i).filter((i) => cats[i] === dom);
  if (chartIdx.length === 0) return null;
  const cs0 = t.series[chartIdx[0]];
  const single = chartIdx.length === 1;
  const rowLabel = (l: string) =>
    t.isTimeSeries && /^\d{4}-\d{2}$/.test(l) ? shortMonthLabel(l) : l;
  if (t.chartHint === "donut") {
    const di = chartIdx[0];
    const data = t.rows
      .map((r) => ({ name: r.label, value: r.values[di] ?? 0 }))
      .filter((d) => d.value > 0);
    if (data.length === 0) return null;
    return (
      <ChartBox height={250}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={56}
            outerRadius={92}
            paddingAngle={2}
            startAngle={90}
            endAngle={-270}
          >
            {data.map((d, i) => (
              <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v: number, n) => [fmtVal(v, cs0), String(n)]} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ChartBox>
    );
  }
  const data = t.rows.map((r) => {
    const o: Record<string, number | string | null> = {
      label: rowLabel(r.label),
    };
    chartIdx.forEach((i) => {
      o[`v${i}`] = r.values[i];
    });
    return o;
  });
  const fmtTip = (
    v: number,
    _n: unknown,
    p: {
      dataKey?: string | number;
    },
  ) => {
    const i = Number(String(p?.dataKey).slice(1)) || 0;
    return [fmtVal(v, t.series[i]), t.series[i]?.name ?? ""] as [
      string,
      string,
    ];
  };
  if (t.chartHint === "line") {
    return (
      <ChartBox>
        <LineChart
          data={data}
          margin={{ top: 12, right: 16, left: 4, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
          <XAxis
            dataKey="label"
            tick={axis}
            tickLine={false}
            axisLine={{ stroke: grid }}
          />
          <YAxis
            tick={axis}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v) => fmtAxis(Number(v), cs0)}
            domain={["auto", "auto"]}
          />
          <Tooltip formatter={fmtTip} />
          {!single && <Legend wrapperStyle={{ fontSize: 11 }} />}
          {chartIdx.map((i, k) => (
            <Line
              key={i}
              type="monotone"
              dataKey={`v${i}`}
              name={t.series[i].name}
              stroke={PALETTE[k % PALETTE.length]}
              strokeWidth={k === 0 ? 3 : 2}
              dot={{ r: 3 }}
            />
          ))}
        </LineChart>
      </ChartBox>
    );
  }
  const height = Math.max(180, t.rows.length * (single ? 30 : 38) + 40);
  return (
    <ChartBox height={Math.min(height, 560)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 56, left: 8, bottom: 4 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={grid} horizontal={false} />
        <XAxis
          type="number"
          tick={axis}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => fmtAxis(Number(v), cs0)}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={axis}
          tickLine={false}
          axisLine={false}
          width={96}
        />
        <Tooltip formatter={fmtTip} />
        {!single && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {chartIdx.map((i, k) => (
          <Bar
            key={i}
            dataKey={`v${i}`}
            name={t.series[i].name}
            fill={PALETTE[k % PALETTE.length]}
            radius={[0, 4, 4, 0]}
          >
            {single && (
              <LabelList
                dataKey={`v${i}`}
                position="right"
                formatter={(v: number) => fmtVal(v, cs0)}
                style={{ fontSize: 11, fill: "#7A6A5A" }}
              />
            )}
          </Bar>
        ))}
      </BarChart>
    </ChartBox>
  );
}
function GenericTableView({ t }: { t: GenericTable }) {
  const rowLabel = (l: string) =>
    t.isTimeSeries && /^\d{4}-\d{2}$/.test(l) ? shortMonthLabel(l) : l;
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b-2 border-[var(--color-border-strong)] text-left">
            <th className="py-2 pr-3 font-bold text-[var(--color-text)]">
              {t.labelName || "구분"}
            </th>
            {t.series.map((s, i) => (
              <th
                key={i}
                className="py-2 pl-3 text-right font-bold text-[var(--color-text)]"
              >
                {s.name}
                {s.unit ? ` (${s.unit})` : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r, ri) => (
            <tr key={ri} className="border-b border-[var(--color-border)]">
              <td className="py-1.5 pr-3 text-[var(--color-text-muted)]">
                {rowLabel(r.label)}
              </td>
              {t.series.map((s, i) => (
                <td
                  key={i}
                  className="tnum py-1.5 pl-3 text-right text-[var(--color-text)]"
                >
                  {fmtVal(r.values[i], s)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function GenericMoM({
  title,
  labelName,
  unit,
  months,
  rows,
  series,
}: {
  title: string;
  labelName: string;
  unit: string;
  months: string[];
  rows: {
    label: string;
    byMonth: Record<string, number | null>;
  }[];
  series: GenericSeries;
}) {
  const data = rows.map((r) => {
    const o: Record<string, number | string | null> = { label: r.label };
    months.forEach((m) => {
      o[m] = r.byMonth[m] ?? null;
    });
    return o;
  });
  return (
    <Panel className="mt-5">
      <h3 className="mb-1 text-[15px] font-bold text-[var(--color-text)]">
        {title} — 전월 대비
      </h3>
      <p className="mb-3 text-[12px] text-[var(--color-text-faint)]">
        {labelName}별 {series.name}
        {unit ? ` (${unit})` : ""} · {months.map(shortMonthLabel).join(" → ")}
      </p>
      <ChartBox height={Math.max(200, rows.length * 30 + 60)}>
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
          <XAxis
            dataKey="label"
            tick={axis}
            tickLine={false}
            axisLine={{ stroke: grid }}
          />
          <YAxis
            tick={axis}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v) => fmtAxis(Number(v), series)}
          />
          <Tooltip
            formatter={(v: number, n) => [
              fmtVal(v, series),
              shortMonthLabel(String(n)),
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: 11 }}
            formatter={(v) => shortMonthLabel(String(v))}
          />
          {months.map((m, i) => (
            <Bar
              key={m}
              dataKey={m}
              name={m}
              fill={
                i === months.length - 1
                  ? BROWN
                  : PALETTE[(i + 2) % PALETTE.length]
              }
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ChartBox>
    </Panel>
  );
}
export const SectionExtraAnalysis = memo(function SectionExtraAnalysis({
  tables,
}: {
  tables: GenericTable[];
}) {
  if (!tables?.length) return null;
  const groups = groupGenericByTitle(tables);
  const groupedKeys = new Set(
    groups.map((g) => g.title.replace(/\s+/g, "").toLowerCase()),
  );
  const tkey = (t: GenericTable) => t.title.replace(/\s+/g, "").toLowerCase();
  const singles = tables.filter(
    (t) => t.isTimeSeries || !t.month || !groupedKeys.has(tkey(t)),
  );
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="＋"
        title="추가 자료 분석"
        sublabel="AI DATA ANALYSIS"
        subtitle="표준 항목 외 자료(연령·지역·상담·월별 현황 등)를 AI가 구조 분석하고 수치는 그대로 읽어 시각화했습니다."
      />

      {groups.map((g) => (
        <GenericMoM
          key={`g-${g.title}`}
          title={g.title}
          labelName={g.labelName}
          unit={g.series[0]?.unit ?? ""}
          months={g.months}
          rows={g.rows}
          series={g.series[0] ?? { name: "값", unit: "", isPercent: false }}
        />
      ))}

      <div className="mt-5 space-y-5">
        {singles.map((t, i) => (
          <Panel key={`t-${i}`}>
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <h3 className="text-[15px] font-bold text-[var(--color-text)]">
                {t.title}
              </h3>
              {t.month && !t.isTimeSeries && (
                <span className="text-[12px] font-semibold text-[var(--color-text-faint)]">
                  {shortMonthLabel(t.month)} 기준
                </span>
              )}
              {t.isTimeSeries && t.detectedMonths.length > 0 && (
                <span className="text-[12px] font-semibold text-[var(--color-text-faint)]">
                  {shortMonthLabel(t.detectedMonths[0])} ~{" "}
                  {shortMonthLabel(
                    t.detectedMonths[t.detectedMonths.length - 1],
                  )}
                </span>
              )}
            </div>
            {t.chartHint !== "table" && <GenericChart t={t} />}
            <GenericTableView t={t} />
            {t.confidence < 0.8 && (
              <p className="mt-2 text-[11px] text-[var(--color-text-faint)]">
                ※ 자동 분석(신뢰도 {Math.round(t.confidence * 100)}%) — 수치를
                원본과 한 번 대조해 주세요.
              </p>
            )}
          </Panel>
        ))}
      </div>
    </section>
  );
});
