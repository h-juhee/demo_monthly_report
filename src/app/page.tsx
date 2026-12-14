import { simulate } from "@/simulate";

import { useRef, useState, useEffect } from "react";
import { extractReportData } from "@/lib/report/loadReportFile";
import { saveReportData } from "@/lib/report/storage";
import {
  previewConfirmationSummary,
  previewNeedsConfirmation,
  type FilePreviewResult,
} from "@/lib/parse/previewTrust";
type Guess =
  | "내원경로"
  | "진료항목"
  | "일별접수"
  | "견적"
  | "블로그"
  | "플레이스"
  | "카페"
  | "검색"
  | "기타";
function guessType(name: string): Guess {
  const s = name.replace(/\s+/g, "").toLowerCase();
  if (s.includes("견적서")) return "견적";
  if (s.includes("blogmanagement")) return "블로그";
  if (s.includes("place-stats") || s.includes("플레이스")) return "플레이스";
  if (s.includes("카페")) return "카페";
  if (s.includes("naver_searchad") || s.includes("naver_datalab"))
    return "검색";
  if (s.includes("내원경로")) return "내원경로";
  if (s.includes("진료항목")) return "진료항목";
  if (s.includes("접수") || s.includes("일별")) return "일별접수";
  return "기타";
}
const GUESS_COLOR: Record<Guess, string> = {
  내원경로: "var(--signal-positive)",
  진료항목: "var(--signal-gold)",
  일별접수: "var(--color-primary)",
  견적: "var(--signal-gold)",
  블로그: "var(--signal-positive)",
  플레이스: "var(--color-primary)",
  카페: "var(--color-secondary)",
  검색: "var(--signal-gold)",
  기타: "var(--color-text-faint)",
};
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "build",
  ".vercel",
  "coverage",
]);
const isXlsx = (name: string) =>
  name.toLowerCase().endsWith(".xlsx") && !name.startsWith("~$");
const isMktJson = (name: string) => {
  const n = name.toLowerCase();
  return (
    n.includes("place-stats") ||
    n.includes("naver_searchad") ||
    n.includes("naver_datalab")
  );
};
const isAccepted = (name: string) => isXlsx(name) || isMktJson(name);
const fileKey = (f: File) => {
  const rel = (
    f as File & {
      webkitRelativePath?: string;
    }
  ).webkitRelativePath;
  return rel && rel.length ? rel : `${f.name}:${f.size}:${f.lastModified}`;
};
function readAllEntries(
  reader: FileSystemDirectoryReader,
): Promise<FileSystemEntry[]> {
  return new Promise((resolve) => {
    const all: FileSystemEntry[] = [];
    const next = () =>
      reader.readEntries(
        (batch) => {
          if (!batch.length) return resolve(all);
          all.push(...batch);
          next();
        },
        () => resolve(all),
      );
    next();
  });
}
async function walkEntry(entry: FileSystemEntry, out: File[]): Promise<void> {
  if (entry.isFile) {
    const f = await new Promise<File | null>((res) =>
      (entry as FileSystemFileEntry).file(
        (file) => res(file),
        () => res(null),
      ),
    );
    if (f && isAccepted(f.name)) out.push(f);
  } else if (entry.isDirectory) {
    if (SKIP_DIRS.has(entry.name)) return;
    const entries = await readAllEntries(
      (entry as FileSystemDirectoryEntry).createReader(),
    );
    for (const e of entries) await walkEntry(e, out);
  }
}
async function gatherFromDrop(dt: DataTransfer): Promise<File[]> {
  const entries: FileSystemEntry[] = [];
  for (const item of Array.from(dt.items)) {
    const entry = item.webkitGetAsEntry?.();
    if (entry) entries.push(entry);
  }
  if (entries.length) {
    const out: File[] = [];
    for (const e of entries) await walkEntry(e, out);
    return out;
  }
  return Array.from(dt.files).filter((f) => isAccepted(f.name));
}
type Mode = "dentweb" | "agency";
export default function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const reportFileRef = useRef<HTMLInputElement>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [loadDragging, setLoadDragging] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const [clinicName, setClinicName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [rangeFrom, setRangeFrom] = useState("");
  const [rangeTo, setRangeTo] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [previewResults, setPreviewResults] = useState<
    FilePreviewResult[] | null
  >(null);
  const [previewHints, setPreviewHints] = useState<string[]>([]);
  const [previewConfirmed, setPreviewConfirmed] = useState(false);
  const [driveClinics, setDriveClinics] = useState<
    {
      canonical: string;
      display: string;
    }[]
  >([]);
  const [driveMonths, setDriveMonths] = useState<string[]>([]);
  const [driveMeta, setDriveMeta] = useState<{
    generatedAt?: string;
    emptyVendors?: string[];
    skippedNative?: string[];
    errorFiles?: string[];
    rosterSource?: string;
    billingClinicCount?: number;
    endedClinics?: string[];
  } | null>(null);
  const [driveClinic, setDriveClinic] = useState("");
  const [driveFrom, setDriveFrom] = useState("");
  const [driveTo, setDriveTo] = useState("");
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveErr, setDriveErr] = useState<string | null>(null);
  const [driveRefreshing, setDriveRefreshing] = useState(false);
  const [driveLoading, setDriveLoading] = useState(false);
  const [dentwebClinics, setDentwebClinics] = useState<string[]>([]);
  const [dentwebClinic, setDentwebClinic] = useState("");
  const [dentwebInstruction, setDentwebInstruction] = useState("");
  const [dentwebBusy, setDentwebBusy] = useState(false);
  const [dentwebErr, setDentwebErr] = useState<string | null>(null);
  const [dentwebLoading, setDentwebLoading] = useState(false);
  const refreshDrive = async () => {
    if (driveRefreshing) return;
    setDriveRefreshing(true);
    setDriveErr(null);
    try {
      const res = await simulate("drive/gather?force=true");
      if (res.ok) {
        const d = await res.json();
        setDriveClinics(d.clinics ?? []);
        setDriveMonths(d.months ?? []);
        setDriveMeta(d.meta ?? null);
      } else
        setDriveErr(
          "데이터 새로고침에 실패했습니다 — 드라이브 연결을 확인하세요.",
        );
    } catch {
      setDriveErr("처리 오류가 발생했습니다.");
    }
    setDriveRefreshing(false);
  };
  useEffect(() => {
    if (mode !== "dentweb") return;
    let cancelled = false;
    (async () => {
      setDentwebLoading(true);
      try {
        const res = await simulate("dentweb/clinics");
        if (!res.ok) return;
        const d = await res.json();
        if (cancelled) return;
        setDentwebClinics(d.clinics ?? []);
      } catch {
      } finally {
        if (!cancelled) setDentwebLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);
  const generateFromDentweb = async () => {
    if (!dentwebClinic || dentwebBusy) return;
    setDentwebBusy(true);
    setDentwebErr(null);
    try {
      const res = await simulate("dentweb/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicName: dentwebClinic,
          instruction: dentwebInstruction,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDentwebErr(data?.error ?? "생성에 실패했습니다.");
        setDentwebBusy(false);
        return;
      }
      saveReportData(data);
      location.assign("#report");
    } catch {
      setDentwebErr("처리 오류가 발생했습니다.");
      setDentwebBusy(false);
    }
  };
  useEffect(() => {
    if (mode !== "agency") return;
    let cancelled = false;
    (async () => {
      setDriveLoading(true);
      try {
        const res = await simulate("drive/gather");
        if (!res.ok) return;
        const d = await res.json();
        if (cancelled) return;
        setDriveClinics(d.clinics ?? []);
        setDriveMonths(d.months ?? []);
        setDriveMeta(d.meta ?? null);
        const ms: string[] = d.months ?? [];
        if (ms.length && !driveFrom && !driveTo) {
          setDriveFrom(ms[ms.length - 1]);
          setDriveTo(ms[ms.length - 1]);
        }
      } catch {
      } finally {
        if (!cancelled) setDriveLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);
  const loadFromDrive = async () => {
    if (!driveClinic || !driveFrom || !driveTo || driveBusy) return;
    setDriveBusy(true);
    setDriveErr(null);
    try {
      const res = await simulate("drive/gather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinic: driveClinic,
          from: driveFrom,
          to: driveTo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDriveErr(data?.error ?? "불러오기에 실패했습니다.");
        setDriveBusy(false);
        return;
      }
      saveReportData({ kind: data.kind, report: data.report });
      location.assign("#report");
    } catch {
      setDriveErr("처리 오류가 발생했습니다.");
      setDriveBusy(false);
    }
  };
  const loadReportFile = async (file?: File | null) => {
    if (!file) return;
    setLoadErr(null);
    try {
      const text = await file.text();
      const data = extractReportData(text, file.name);
      if (!data) {
        setLoadErr(
          "이 파일에서 편집할 리포트 데이터를 찾지 못했습니다. 앱에서 생성·저장한 리포트(.html/.json)인지 확인해주세요. (레퍼런스·거래처발송용으로 저장한 파일에는 편집 데이터가 들어있지 않습니다.)",
        );
        return;
      }
      saveReportData(data);
      location.assign("#report");
    } catch {
      setLoadErr("파일을 읽지 못했습니다. 다시 시도해주세요.");
    }
  };
  const runPreview = (selected: File[]) => {
    if (mode !== "dentweb") {
      setPreviewResults(null);
      setPreviewHints([]);
      setPreviewing(false);
      return;
    }
    const xlsxFiles = selected.filter((f) =>
      f.name.toLowerCase().endsWith(".xlsx"),
    );
    if (xlsxFiles.length === 0) {
      setPreviewResults(null);
      setPreviewHints([]);
      setPreviewing(false);
      return;
    }
    setPreviewing(true);
    setPreviewResults(null);
    setPreviewHints([]);
    const fd = new FormData();
    for (const f of xlsxFiles) fd.append("files", f);
    simulate("preview", { method: "POST", body: fd })
      .then((r) => r.json())
      .then((data) => {
        setPreviewResults(data.results ?? null);
        setPreviewHints(data.overallHints ?? []);
      })
      .catch(() => {})
      .finally(() => setPreviewing(false));
  };
  const addFiles = (incoming: File[] | FileList | null) => {
    if (!incoming) return;
    const next = Array.from(incoming).filter((f) => isAccepted(f.name));
    if (next.length === 0) {
      setError(
        mode === "agency"
          ? "분석 가능한 파일을 찾지 못했습니다. 견적서·blogManagement·플레이스·카페 .xlsx 파일을 올려주세요."
          : "분석 가능한 파일을 찾지 못했습니다. 덴트웹에서 내려받은 내원경로·진료항목·일별접수 .xlsx 파일을 올려주세요.",
      );
      return;
    }
    setError(null);
    setPreviewConfirmed(false);
    const map = new Map(files.map((f) => [fileKey(f), f]));
    for (const f of next) map.set(fileKey(f), f);
    const merged = [...map.values()];
    setFiles(merged);
    runPreview(merged);
  };
  const removeFile = (key: string) => {
    const next = files.filter((f) => fileKey(f) !== key);
    setFiles(next);
    setPreviewConfirmed(false);
    runPreview(next);
  };
  const previewConfirmItems =
    mode === "dentweb"
      ? previewConfirmationSummary(previewResults, previewHints)
      : [];
  const needsPreviewConfirmation =
    mode === "dentweb" &&
    previewNeedsConfirmation(previewResults, previewHints);
  const submit = async () => {
    if (files.length === 0) {
      setError("엑셀 파일을 1개 이상 첨부해주세요.");
      return;
    }
    if (mode === "dentweb" && previewing) {
      setError("파일 인식이 끝난 뒤 다시 생성해주세요.");
      return;
    }
    if (needsPreviewConfirmation && !previewConfirmed) {
      setError("인식 불가 또는 확인 필요 항목을 먼저 확인해주세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set(
        "clinicName",
        clinicName.trim() || (mode === "agency" ? "이 거래처" : "이 병원"),
      );
      if (mode) fd.set("mode", mode);
      if (prompt.trim()) fd.set("instruction", prompt.trim());
      if (mode === "dentweb" && rangeFrom && rangeTo) {
        fd.set("rangeFrom", rangeFrom);
        fd.set("rangeTo", rangeTo);
      }
      for (const f of files) fd.append("files", f);
      const res = await simulate("analyze", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "분석에 실패했습니다.");
        setBusy(false);
        return;
      }
      saveReportData(data);
      location.assign("#report");
    } catch {
      setError("처리 오류가 발생했습니다. 다시 시도해주세요.");
      setBusy(false);
    }
  };
  if (mode === null) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-20">
        <div className="animate-fade-in text-center">
          <span className="text-[12px] font-black tracking-widest text-[var(--color-secondary)]">
            LUNE&amp;LEAF
          </span>
          <h1 className="mt-2 text-[30px] font-black leading-tight text-[var(--color-primary)]">
            리포트 자동 생성
          </h1>
          <p className="mt-2 text-[14px] text-[var(--color-text-muted)]">
            가상 치과를 선택하면 파일 없이 보고서를 만들 수 있습니다.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <button
            onClick={() => {
              setMode("dentweb");
              setError(null);
            }}
            className="group rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-left shadow-[var(--shadow-sm)] transition hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)]"
          >
            <div className="text-[26px]">🦷</div>
            <h2 className="mt-3 text-[18px] font-black text-[var(--color-primary)]">
              덴트웹 자료 분석
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              병원 운영 데이터(내원경로·진료항목·일별접수)로 현황 진단 + 마케팅
              방향성·컨셉·톤앤매너 + 로드맵 전략 리포트
            </p>
            <span className="mt-4 inline-block text-[13px] font-bold text-[var(--color-primary)]">
              시작 →
            </span>
          </button>
          <button
            onClick={() => {
              setMode("agency");
              setError(null);
            }}
            className="group rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-left shadow-[var(--shadow-sm)] transition hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)]"
          >
            <div className="text-[26px]">📈</div>
            <h2 className="mt-3 text-[18px] font-black text-[var(--color-primary)]">
              실행업무 현황
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--color-text-muted)]">
              월별 블로그 발행, 플레이스 순위, 카페 게시 내역과 예약 현황 리포트
            </p>
            <span className="mt-4 inline-block text-[13px] font-bold text-[var(--color-primary)]">
              시작 →
            </span>
          </button>
        </div>

        <div
          onClick={() => reportFileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setLoadDragging(true);
          }}
          onDragLeave={() => setLoadDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setLoadDragging(false);
            const dropped = Array.from(e.dataTransfer.files).find((f) =>
              /\.(html?|json)$/i.test(f.name),
            );
            if (!dropped) {
              setLoadErr(
                "리포트 파일(.html / .json)을 찾지 못했습니다 — 앱에서 저장한 리포트 파일을 놓아주세요.",
              );
              return;
            }
            loadReportFile(dropped);
          }}
          className={`mt-8 cursor-pointer rounded-[var(--radius-md)] border border-dashed bg-[var(--color-surface)] px-6 py-5 text-center transition ${loadDragging ? "border-[var(--color-primary)] bg-[var(--color-surface-alt)]" : "border-[var(--color-border-strong)]"}`}
        >
          <p className="text-[14px] font-bold text-[var(--color-text)]">
            이미 만든 리포트 수정하기
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-text-muted)]">
            저장한 리포트 파일(.html / .json)을 <b>여기로 끌어다 놓거나</b>{" "}
            버튼으로 불러오면 재생성 없이 방향·제안·메모를 수기로 고칠 수
            있습니다.
            <br />
            수치는 그대로 보존되고, 목표·제안은 ‘수기’ 메모로 덧붙입니다.
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              reportFileRef.current?.click();
            }}
            className="mt-3 rounded-[var(--radius-sm)] border border-[var(--color-primary)] bg-white px-4 py-2 text-[13px] font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-surface-alt)]"
          >
            📂 리포트 파일 불러오기
          </button>
          <input
            ref={reportFileRef}
            type="file"
            accept=".html,.htm,.json"
            className="hidden"
            onChange={(e) => loadReportFile(e.target.files?.[0])}
          />
          {loadErr && (
            <p className="mt-3 text-[12px] font-semibold text-[var(--color-danger)]">
              {loadErr}
            </p>
          )}
        </div>
      </main>
    );
  }
  const COPY = {
    dentweb: {
      title: "덴트웹 자료 분석",
      desc: "병원 운영 데이터(엑셀)를 올리면, 현황 진단부터 마케팅 방향성·컨셉·톤앤매너, 실행 로드맵까지 원장님 미팅용 전략 리포트를 자동으로 만들어 드립니다.",
      nameLabel: "병원명",
      namePlaceholder: "예: 달온결치과",
      dataLabel: "데이터 (.xlsx · 폴더째 가능)",
      dataHint:
        "내원경로 분포 · 진료항목별 통계 · 일별 접수환자수 (여러 달·여러 폴더 한꺼번에 가능)",
      submit: "전략 리포트 생성",
    },
    agency: {
      title: "실행업무 현황 리포트",
      desc: "거래처별 계약 상품·건수와 실행 진행사항, 성과를 정리합니다. 견적서·blogManagement·플레이스·카페 파일을 올리세요. 성과는 덴트웹 운영 데이터(매출) 또는 네이버 예약(신청·내원)을 함께 올리면 자동 포함됩니다.",
      nameLabel: "거래처명",
      namePlaceholder: "예: 달온결치과",
      dataLabel: "실행업무 데이터 (.xlsx · 폴더째 가능)",
      dataHint:
        "견적서 · blogManagement · 월간 플레이스 · 지역 카페진행 (+ 덴트웹 운영 엑셀 = 매출 / 네이버 예약 = 예약 성과)",
      submit: "실행업무 리포트 생성",
    },
  }[mode];
  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <div className="animate-fade-in">
        <button
          onClick={() => {
            setMode(null);
            setError(null);
          }}
          className="mb-3 text-[13px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
        >
          ← 모드 선택
        </button>
        <span className="block text-[12px] font-black tracking-widest text-[var(--color-secondary)]">
          LUNE&amp;LEAF
        </span>
        <h1 className="mt-2 text-[30px] font-black leading-tight text-[var(--color-primary)]">
          {COPY.title}
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text-muted)]">
          {COPY.desc}
        </p>
      </div>

      {mode === "dentweb" && (
        <div className="mt-8 rounded-[var(--radius-md)] border-2 border-[var(--color-secondary)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <span className="text-[18px]">📂</span>
            <h2 className="text-[15px] font-black text-[var(--color-primary)]">
              가상 드라이브 자동 생성
            </h2>
          </div>
          <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
            가상 치과 8곳 중 하나를 선택하세요. 파일 없이 월별 운영 지표를
            확인할 수 있습니다.
          </p>
          {dentwebClinics.length === 0 ? (
            dentwebLoading ? (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--color-surface-alt)] border-t-[var(--color-primary)]" />
                가상 드라이브 치과 목록 불러오는 중…
              </p>
            ) : (
              <p className="mt-3 text-[12px] text-[var(--color-text-faint)]">
                가상 드라이브가 연결되지 않았거나 덴트웹 파일이 없습니다.
                아래에서 파일을 직접 올려도 됩니다.
              </p>
            )
          ) : (
            <>
              <label className="mt-4 block text-[13px] font-semibold text-[var(--color-text)]">
                치과 선택
              </label>
              <select
                value={dentwebClinic}
                onChange={(e) => setDentwebClinic(e.target.value)}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--color-primary)]"
              >
                <option value="">
                  치과를 선택하세요 ({dentwebClinics.length}곳)
                </option>
                {dentwebClinics.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <label className="mt-4 block text-[13px] font-semibold text-[var(--color-text)]">
                사전 지시 (선택)
              </label>
              <textarea
                value={dentwebInstruction}
                onChange={(e) => setDentwebInstruction(e.target.value)}
                rows={2}
                placeholder="예: 임플란트 강조 / 50대 타겟 / 신뢰감 있는 톤"
                className="mt-1.5 w-full resize-y rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--color-primary)]"
              />
              <button
                onClick={generateFromDentweb}
                disabled={dentwebBusy || !dentwebClinic}
                className="mt-4 w-full rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2.5 text-[14px] font-bold text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
              >
                {dentwebBusy
                  ? "리포트 생성 중…"
                  : "가상 드라이브에서 리포트 생성"}
              </button>
              {dentwebErr && (
                <p className="mt-2 text-[12px] font-semibold text-[var(--color-danger)]">
                  {dentwebErr}
                </p>
              )}
            </>
          )}
          <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-center text-[11px] text-[var(--color-text-faint)]">
            파일명으로 샘플 분석 체험 · 파일 내용은 분석하지 않습니다
          </p>
        </div>
      )}

      {mode === "agency" && (
        <div className="mt-8 rounded-[var(--radius-md)] border-2 border-[var(--color-secondary)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <span className="text-[18px]">📁</span>
            <h2 className="text-[15px] font-black text-[var(--color-primary)]">
              가상 드라이브에서 자동 불러오기
            </h2>
          </div>
          <p className="mt-1 text-[12px] text-[var(--color-text-muted)]">
            청구시트 기준 거래처를 골라 기간으로 자동 취합합니다. (폴더의 월이
            아니라 파일 내부 날짜 기준 · 청구에 없는 거래처는 거래 종료)
          </p>
          {driveClinics.length === 0 ? (
            driveLoading ? (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--color-surface-alt)] border-t-[var(--color-primary)]" />
                청구시트 불러오는 중…
              </p>
            ) : (
              <p className="mt-3 text-[12px] text-[var(--color-text-faint)]">
                드라이브가 연결되지 않았습니다. 아래에서 파일을 직접 올려도
                됩니다.
              </p>
            )
          ) : (
            <>
              <label className="mt-4 block text-[13px] font-semibold text-[var(--color-text)]">
                거래처
              </label>
              <select
                value={driveClinic}
                onChange={(e) => setDriveClinic(e.target.value)}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--color-primary)]"
              >
                <option value="">
                  거래처 선택 (청구 기준 {driveClinics.length}곳)
                </option>
                {driveClinics.map((c) => (
                  <option key={c.canonical} value={c.canonical}>
                    {c.display}
                  </option>
                ))}
              </select>
              <label className="mt-4 block text-[13px] font-semibold text-[var(--color-text)]">
                기간 (월 범위)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="month"
                  value={driveFrom}
                  min={driveMonths[0]}
                  max={driveMonths[driveMonths.length - 1]}
                  onChange={(e) => setDriveFrom(e.target.value)}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2 text-[14px] outline-none focus:border-[var(--color-primary)]"
                />
                <span className="text-[13px] text-[var(--color-text-muted)]">
                  ~
                </span>
                <input
                  type="month"
                  value={driveTo}
                  min={driveMonths[0]}
                  max={driveMonths[driveMonths.length - 1]}
                  onChange={(e) => setDriveTo(e.target.value)}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2 text-[14px] outline-none focus:border-[var(--color-primary)]"
                />
              </div>
              <button
                onClick={loadFromDrive}
                disabled={driveBusy || !driveClinic || !driveFrom || !driveTo}
                className="mt-4 w-full rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2.5 text-[14px] font-bold text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
              >
                {driveBusy ? "불러오는 중…" : "드라이브에서 리포트 생성"}
              </button>
              {driveErr && (
                <p className="mt-2 text-[12px] font-semibold text-[var(--color-danger)]">
                  {driveErr}
                </p>
              )}
              <button
                onClick={refreshDrive}
                disabled={driveRefreshing}
                className="mt-2 text-[11px] font-semibold text-[var(--color-text-muted)] underline-offset-2 hover:underline disabled:opacity-50"
              >
                {driveRefreshing
                  ? "새로고침 중…"
                  : "🔄 데이터 새로고침 (가상 목록)"}
              </button>
              {driveMeta && (
                <p className="mt-2 text-[10px] text-[var(--color-text-faint)]">
                  {driveMeta.rosterSource === "billing"
                    ? `청구시트 기준 ${driveMeta.billingClinicCount ?? driveClinics.length}곳`
                    : "원장 기준"}
                  {driveMeta.endedClinics?.length
                    ? ` · 거래종료 ${driveMeta.endedClinics.length}곳(청구에 없음)`
                    : ""}
                  {driveMeta.skippedNative?.length
                    ? ` · .gsheet ${driveMeta.skippedNative.length}개 미포함(추후 Apps Script)`
                    : ""}
                  {driveMeta.emptyVendors?.length
                    ? ` · 자료없음: ${driveMeta.emptyVendors.join("·")}`
                    : ""}
                </p>
              )}
              {driveMeta?.errorFiles?.length ? (
                <p
                  className="mt-1 text-[10px] font-semibold text-[var(--color-danger)]"
                  title={driveMeta.errorFiles.join("\n")}
                >
                  ⚠️ 파싱 실패 파일 {driveMeta.errorFiles.length}건 — 해당
                  자료는 집계에서 빠집니다(원본 확인):{" "}
                  {driveMeta.errorFiles.slice(0, 3).join(", ")}
                  {driveMeta.errorFiles.length > 3 ? " 외" : ""}
                </p>
              ) : null}
            </>
          )}
          <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-center text-[11px] text-[var(--color-text-faint)]">
            파일명으로 샘플 분석 체험 · 파일 내용은 분석하지 않습니다
          </p>
        </div>
      )}

      <div className="mt-8 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <label className="block text-[13px] font-semibold text-[var(--color-text)]">
          {COPY.nameLabel}
        </label>
        <input
          value={clinicName}
          onChange={(e) => setClinicName(e.target.value)}
          placeholder={COPY.namePlaceholder}
          className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--color-primary)]"
        />

        {mode === "dentweb" && (
          <>
            <label className="mt-5 block text-[13px] font-semibold text-[var(--color-text)]">
              사전 지시 (선택)
            </label>
            <p className="mb-1.5 text-[11px] text-[var(--color-text-faint)]">
              리포트 생성 시 반영됩니다. 데이터 수치는 그대로 유지되고, 서술의
              방향·강조·톤만 지시에 맞춰집니다.
            </p>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="예: 임플란트와 교정 중심으로 강조 / 톤은 신뢰감 있게 / 50~60대 타겟 강조 / 다음 달 이벤트 아이디어를 풍부하게"
              className="mt-1 w-full resize-y rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--color-primary)]"
            />

            <label className="mt-5 block text-[13px] font-semibold text-[var(--color-text)]">
              분석 기간 (선택)
            </label>
            <p className="mb-1.5 text-[11px] text-[var(--color-text-faint)]">
              월별 파일이면 자동 인식되어 비워둬도 됩니다. 파일명에 월이 없는
              &lsquo;기간 집계&rsquo; 자료(예: 2026년내원경로분포.xlsx)는 실제
              기간을 지정해 주세요.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="month"
                value={rangeFrom}
                onChange={(e) => setRangeFrom(e.target.value)}
                className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2 text-[14px] outline-none focus:border-[var(--color-primary)]"
              />
              <span className="text-[13px] text-[var(--color-text-muted)]">
                ~
              </span>
              <input
                type="month"
                value={rangeTo}
                onChange={(e) => setRangeTo(e.target.value)}
                className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2 text-[14px] outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </>
        )}

        <label className="mt-5 block text-[13px] font-semibold text-[var(--color-text)]">
          {COPY.dataLabel}
        </label>
        <p className="mb-1.5 text-[11px] text-[var(--color-text-faint)]">
          {COPY.dataHint}
        </p>
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={async (e) => {
            e.preventDefault();
            setDragging(false);
            const collected = await gatherFromDrop(e.dataTransfer);
            addFiles(collected);
          }}
          className={`cursor-pointer rounded-[var(--radius-md)] border-2 border-dashed px-4 py-8 text-center transition ${dragging ? "border-[var(--color-primary)] bg-[var(--color-surface-alt)]" : "border-[var(--color-border-strong)]"}`}
        >
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            폴더 또는 엑셀 파일을 끌어다 놓으세요
          </p>
          <p className="mt-1 text-[12px] text-[var(--color-text-faint)]">
            폴더를 통째로 놓으면 안의 .xlsx를 모두 찾아 분석합니다 · 환자목록
            시트(개인정보)는 사용하지 않습니다.
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-[12px] font-semibold text-[var(--color-text)]"
            >
              파일 선택
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                folderInputRef.current?.click();
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-[12px] font-semibold text-[var(--color-text)]"
            >
              폴더 선택
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.json"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <input
            ref={(el) => {
              folderInputRef.current = el;
              if (el && !el.hasAttribute("webkitdirectory"))
                el.setAttribute("webkitdirectory", "");
            }}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {files.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {files.map((f) => {
              const g = guessType(f.name);
              const key = fileKey(f);
              const preview = previewResults?.find((p) => p.name === f.name);
              return (
                <li
                  key={key}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-2 text-[13px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white shrink-0"
                        style={{
                          background: preview
                            ? preview.type === "unknown"
                              ? "var(--color-text-faint)"
                              : preview.warnings.length > 0
                                ? "var(--signal-warning,#d97706)"
                                : "var(--signal-positive)"
                            : GUESS_COLOR[g],
                        }}
                      >
                        {preview ? preview.typeLabel : g}
                      </span>
                      <span className="truncate text-[var(--color-text)]">
                        {f.name}
                      </span>
                      {preview?.month && (
                        <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                          {preview.month}
                        </span>
                      )}
                      {preview?.summary && (
                        <span className="shrink-0 text-[11px] text-[var(--color-text-faint)]">
                          — {preview.summary}
                        </span>
                      )}
                    </span>
                    <button
                      onClick={() => removeFile(key)}
                      className="ml-2 shrink-0 text-[12px] text-[var(--color-text-faint)] hover:text-[var(--color-danger)]"
                    >
                      삭제
                    </button>
                  </div>
                  {preview?.warnings.map((w, i) => (
                    <p
                      key={i}
                      className="mt-1 pl-2 text-[11px] text-[var(--signal-warning,#d97706)]"
                    >
                      △ {w}
                    </p>
                  ))}
                </li>
              );
            })}
          </ul>
        )}

        {previewing && (
          <p className="mt-2 text-[12px] text-[var(--color-text-muted)] animate-pulse">
            파일 인식 중…
          </p>
        )}
        {!previewing && previewHints.length > 0 && (
          <div className="mt-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-2">
            {previewHints.map((h, i) => (
              <p key={i} className="text-[12px] text-[var(--color-text-muted)]">
                ℹ {h}
              </p>
            ))}
          </div>
        )}

        {needsPreviewConfirmation && (
          <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--signal-warning,#d97706)] bg-[var(--color-surface-alt)] px-3 py-2.5">
            <p className="text-[12px] font-bold text-[var(--color-text)]">
              확인 필요 항목
            </p>
            <ul className="mt-1 space-y-0.5">
              {previewConfirmItems.slice(0, 5).map((item, i) => (
                <li
                  key={i}
                  className="text-[11px] leading-relaxed text-[var(--color-text-muted)]"
                >
                  △ {item}
                </li>
              ))}
              {previewConfirmItems.length > 5 && (
                <li className="text-[11px] text-[var(--color-text-faint)]">
                  외 {previewConfirmItems.length - 5}건
                </li>
              )}
            </ul>
            <label className="mt-2 flex items-start gap-2 text-[12px] font-semibold text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={previewConfirmed}
                onChange={(e) => setPreviewConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>
                위 항목을 확인했습니다. 인식 불가 파일은 자동 매핑 또는 제외될
                수 있습니다.
              </span>
            </label>
          </div>
        )}

        {error && (
          <p className="mt-3 text-[13px] font-semibold text-[var(--color-danger)]">
            {error}
          </p>
        )}

        <button
          onClick={submit}
          disabled={
            busy ||
            previewing ||
            (needsPreviewConfirmation && !previewConfirmed)
          }
          className="mt-5 w-full rounded-[var(--radius-sm)] bg-[var(--color-primary)] py-3 text-[15px] font-bold text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
        >
          {busy ? "분석 중…" : COPY.submit}
        </button>
      </div>

      {busy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="rounded-[var(--radius-md)] bg-white px-8 py-6 text-center shadow-[var(--shadow-lg)]">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-surface-alt)] border-t-[var(--color-primary)]" />
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              데이터 분석 및 전략 생성 중…
            </p>
            <p className="mt-1 text-[12px] text-[var(--color-text-faint)]">
              가상 데이터 생성 → 지표 계산 → 템플릿 서술
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
