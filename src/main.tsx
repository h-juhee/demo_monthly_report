import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import Login from "./app/login/page";
import Home from "./app/page";

import "./app/globals.css";
const Report = lazy(() => import("./app/report/page"));
const root = createRoot(document.getElementById("root")!);
function render() {
  const Page = !sessionStorage.getItem("folio:active")
    ? Login
    : location.hash === "#report"
      ? Report
      : Home;
  root.render(
    <Suspense fallback={<p role="status">화면을 준비하고 있습니다…</p>}>
      {Page !== Login && (
        <header className="print:hidden flex justify-between gap-3 bg-stone-800 px-5 py-3 text-xs text-white">
          <span>가상 데이터 전용 · 실제 자료 입력 금지</span>
          <button
            onClick={() => {
              for (const key of ["active", "report", "guide"])
                sessionStorage.removeItem("folio:" + key);
              location.replace("./");
            }}
          >
            데모 종료
          </button>
        </header>
      )}
      <Page />
    </Suspense>,
  );
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();
