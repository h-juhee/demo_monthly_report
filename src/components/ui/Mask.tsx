import { createContext, useContext, type ReactNode } from "react";
export const MaskContext = createContext<{
  mask: boolean;
  client: boolean;
  alias: string;
}>({
  mask: false,
  client: false,
  alias: "○○치과",
});
export const useMask = () => useContext(MaskContext);
export function AgencyInternal({ children }: { children: ReactNode }) {
  const { mask, client } = useMask();
  if (mask) return <Sensitive>{children}</Sensitive>;
  if (client) return <span className="text-[var(--color-text-faint)]">—</span>;
  return <>{children}</>;
}
export function Sensitive({ children }: { children: ReactNode }) {
  const { mask } = useMask();
  if (!mask) return <>{children}</>;
  return (
    <span
      className="select-none rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-1.5 py-0.5 text-[0.85em] font-semibold text-[var(--color-text-faint)]"
      title="레퍼런스용으로 가려진 정보"
    >
      비공개
    </span>
  );
}
export function scrubName<T>(obj: T, realName: string, alias: string): T {
  if (!realName) return obj;
  if (typeof obj === "string")
    return obj.split(realName).join(alias) as unknown as T;
  if (Array.isArray(obj))
    return obj.map((x) => scrubName(x, realName, alias)) as unknown as T;
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(obj))
      out[k] = scrubName((obj as Record<string, unknown>)[k], realName, alias);
    return out as T;
  }
  return obj;
}
const MONEY_RE = /\d[\d,.]*\s*(?:억\s*원|만\s*원|억|원)/g;
export function scrubMoney<T>(obj: T): T {
  if (typeof obj === "string")
    return obj.replace(MONEY_RE, "비공개") as unknown as T;
  if (Array.isArray(obj)) return obj.map((x) => scrubMoney(x)) as unknown as T;
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(obj))
      out[k] = scrubMoney((obj as Record<string, unknown>)[k]);
    return out as T;
  }
  return obj;
}
