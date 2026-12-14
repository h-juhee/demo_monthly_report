import { TEAM_META, type TeamGuide, type TeamPlan } from "@/types/team";
export function TeamGuideView({ guide }: { guide: TeamGuide }) {
  const monthLabel = guide.targetMonth.replace("-", ".");
  return (
    <div>
      <div className="mb-7 border-b-2 border-[var(--color-border-strong)] pb-4">
        <p className="text-[12px] font-black tracking-wide text-[var(--color-secondary)]">
          팀별 실행 가이드 · 사내 업무 분배
        </p>
        <h1 className="mt-1.5 text-[27px] font-black leading-tight text-[var(--color-primary)]">
          {guide.clinicName} · {monthLabel} 실행 가이드
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]">
          {guide.overview}
        </p>
      </div>
      <div className="space-y-5">
        {guide.teams.map((t) => (
          <TeamCard key={t.team} plan={t} />
        ))}
      </div>
    </div>
  );
}
function TeamCard({ plan }: { plan: TeamPlan }) {
  const meta = TEAM_META[plan.team];
  return (
    <div className="avoid-break overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
      <div className="flex">
        <span
          className="w-2 shrink-0"
          style={{ background: meta.accent }}
          aria-hidden
        />
        <div className="min-w-0 flex-1 p-5">
          <div
            className="flex flex-wrap items-center gap-2 border-b pb-3"
            style={{ borderColor: meta.accent + "33" }}
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[16px]"
              style={{ background: meta.accent + "22" }}
            >
              {meta.emoji}
            </span>
            <h2 className="text-[18px] font-extrabold text-[var(--color-text)]">
              {meta.label}
            </h2>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-bold"
              style={{ background: meta.accent + "1A", color: meta.accent }}
            >
              업무 {plan.tasks.length}
            </span>
            <span className="ml-auto text-[11px] text-[var(--color-text-faint)]">
              {meta.role}
            </span>
          </div>
          <p className="mt-2.5 text-[13.5px] font-semibold leading-relaxed text-[var(--color-text)]">
            {plan.mission}
          </p>
          <ol className="mt-2">
            {plan.tasks.map((task, i) => (
              <li
                key={i}
                className={`py-3 ${i ? "border-t border-[var(--color-border)]" : ""}`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-px flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold"
                    style={{
                      background: meta.accent + "22",
                      color: meta.accent,
                    }}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14.5px] font-bold text-[var(--color-text)]">
                        {task.title}
                      </h3>
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                        style={
                          task.priority === "높음"
                            ? {
                                background: "var(--signal-risk-bg)",
                                color: "var(--signal-risk)",
                              }
                            : {
                                background: "var(--color-surface-alt)",
                                color: "var(--color-text-faint)",
                              }
                        }
                      >
                        {task.priority}
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {task.steps.map((s, j) => (
                        <li
                          key={j}
                          className="flex gap-1.5 text-[13px] leading-relaxed text-[var(--color-text-muted)]"
                        >
                          <span style={{ color: meta.accent }} aria-hidden>
                            →
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                    <p
                      className="mt-1.5 text-[12px] font-bold"
                      style={{ color: meta.accent }}
                    >
                      산출물{" "}
                      <span className="ml-1 font-semibold text-[var(--color-text)]">
                        {task.deliverable}
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {plan.collaboration && (
            <p className="mt-3 rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--color-text-muted)]">
              🤝 <b className="text-[var(--color-text)]">협업</b> ·{" "}
              {plan.collaboration}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
