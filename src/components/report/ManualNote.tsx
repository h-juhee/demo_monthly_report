import { memo } from "react";
import { Editable, useEdit } from "@/components/ui/Editable";
import { useMask } from "@/components/ui/Mask";
const NOTE_PATH = "@@note";
export const ManualNote = memo(function ManualNote({
  note,
}: {
  note?: string;
}) {
  const { editing } = useEdit();
  const { mask } = useMask();
  const value = note ?? "";
  if (mask) return null;
  if (!editing && !value.trim()) return null;
  return (
    <section className="pt-8">
      <div className="rounded-[var(--radius-md,12px)] border border-[var(--color-border-strong)] border-l-4 border-l-[var(--color-primary)] bg-[var(--color-surface-alt)] px-5 py-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[10px] font-bold text-white">
            ✎ 수기 작성
          </span>
          <h3 className="text-[14px] font-bold text-[var(--color-text)]">
            전략 제안 · 메모
          </h3>
        </div>
        <Editable
          path={NOTE_PATH}
          value={value}
          className="block min-h-[2.4em] whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--color-text)]"
        />
        {editing && !value.trim() && (
          <p className="mt-1 text-[11px] text-[var(--color-text-faint)]">
            위 영역을 클릭해 제안·목표·코멘트를 적으세요. (예: 목표 — 다음 달
            신환 30% 증가 / 추천 패키지 제안)
          </p>
        )}
        <p className="mt-2 border-t border-[var(--color-divider,#EEE7DF)] pt-2 text-[10px] text-[var(--color-text-faint)]">
          수기 작성 항목입니다. 표·차트의 집계 수치는 자동 계산값으로 변경되지
          않습니다.
        </p>
      </div>
    </section>
  );
});
