export default function Login() {
  function start() {
    sessionStorage.setItem("folio:active", "yes");
    location.replace("./");
  }
  return (
    <main className="mx-auto flex min-h-[85vh] max-w-md flex-col justify-center px-6">
      <p className="text-sm font-bold tracking-widest text-[var(--color-secondary)]">
        LUNE &amp; LEAF / DEMO
      </p>
      <h1 className="my-4 text-3xl font-black text-[var(--color-primary)]">
        치과 월간 리포트
      </h1>
      <p className="leading-7">
        가상 치과를 선택하고 내원 경로와 마케팅 실행 내역을 월별 보고서로 만들어
        보세요.
      </p>
      <button
        onClick={start}
        className="my-6 rounded-xl bg-[var(--color-primary)] py-4 font-bold text-white"
      >
        데모 로그인
      </button>
      <p className="text-sm">
        계정 없이 체험할 수 있습니다. 실제 환자 정보나 업무 자료는 입력하지
        마세요.
      </p>
    </main>
  );
}
