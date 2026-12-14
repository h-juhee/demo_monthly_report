import { createContext, useContext, type ReactNode } from "react";
export interface EditCtx {
  editing: boolean;
  onEdit: (path: string, value: string) => void;
}
export const EditContext = createContext<EditCtx>({
  editing: false,
  onEdit: () => {},
});
export const useEdit = () => useContext(EditContext);
export function deepSet<T>(obj: T, path: string, value: string): T {
  const keys = path.split(".");
  const clone: T =
    typeof structuredClone === "function"
      ? structuredClone(obj)
      : JSON.parse(JSON.stringify(obj));
  let cur: Record<string, unknown> = clone as unknown as Record<
    string,
    unknown
  >;
  for (let i = 0; i < keys.length - 1; i++) {
    cur = cur[keys[i]] as Record<string, unknown>;
    if (cur == null) return clone;
  }
  cur[keys[keys.length - 1]] = value;
  return clone;
}
export function EditableText({
  k,
  edits,
  def,
  rich,
}: {
  k: string;
  edits?: Record<string, string> | null;
  def: string;
  rich?: ReactNode;
}) {
  const { editing } = useEdit();
  const override = edits?.[k];
  if (!editing && override == null) return <>{rich ?? def}</>;
  return <Editable path={`@@${k}`} value={override ?? def} />;
}
export function Editable({
  path,
  value,
  className = "",
}: {
  path: string;
  value: string;
  className?: string;
}) {
  const { editing, onEdit } = useEdit();
  if (!editing) return <>{value}</>;
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      data-edit-path={path}
      onBlur={(e) => {
        const t = (e.currentTarget.textContent ?? "").trim();
        if (t !== value) onEdit(path, t);
      }}
      className={`editable-on cursor-text rounded-[3px] px-0.5 outline-dashed outline-1 outline-[var(--color-secondary)] focus:outline-2 focus:outline-[var(--color-primary)] ${className}`}
    >
      {value}
    </span>
  );
}
