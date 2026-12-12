import { createServerSupabase } from "@/lib/supabase/server";
import DocumentCard from "@/components/DocumentCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

/**
 * 2026-12-12 점검: 라이브 대시보드가 「총 수집 문서 0 · 최근 문서 없음」으로 떴습니다.
 * 원인은 데이터가 아니라 **집계 질의의 statement timeout** 이었습니다
 * (`/api/debug` → docsErr: "canceling statement due to statement timeout").
 * 문서 목록과 `count: "exact"` 를 한 질의에 묶으면 112만 행에서 시간 초과가 납니다.
 *
 * 고친 방식 (2026-12-12 실측: documents 약 49만 행, count(*)=exact 는 4초 statement timeout)
 *  1) 최근 목록은 count 없이 (collected_at DESC 인덱스로 limit 10만, 57ms)
 *  2) 총계는 planned(PostgreSQL 추정치) — exact count 는 이 규모에서 항상 timeout 이라 쓰지 않음
 *  3) 오늘 수집은 collected_at 범위 head count(exact, 7ms)
 *  4) 「상태」는 고정 문구 대신 collection_runs 의 마지막 실행을 읽어 표시
 */
export default async function DashboardPage() {
  const supabase = createServerSupabase();

  let recent: any[] = [];
  let total = 0;
  let totalApprox = false;
  let todayTotal = 0;
  let statusText = "수집 이력 없음";
  let statusDetail = "";

  try {
    const recentRes = await supabase
      .from("documents")
      .select("*")
      .order("collected_at", { ascending: false })
      .limit(10);
    recent = recentRes.data || [];
  } catch {}

  try {
    // planned = PostgreSQL 플래너 추정 행수 — 이 규모(약 49만 행)에서 exact count(*)는 4초 timeout
    const est = await supabase
      .from("documents")
      .select("id", { count: "planned", head: true });
    if (est.error) throw est.error;
    total = est.count ?? 0;
    totalApprox = true;
  } catch {}

  try {
    const todayStr = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10) + "T00:00:00+09:00";
    const todayRes = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .gte("collected_at", todayStr);
    todayTotal = todayRes.count ?? 0;
  } catch {}

  try {
    const runRes = await supabase
      .from("collection_runs")
      .select("status, started_at, finished_at, total_collected")
      .order("started_at", { ascending: false })
      .limit(1);
    const run = (runRes.data || [])[0];
    if (run) {
      const map: Record<string, string> = {
        running: "수집 중",
        finished: "최근 수집 완료",
        completed: "최근 수집 완료",
        failed: "최근 수집 실패",
      };
      statusText = map[String(run.status)] || String(run.status || "—");
      const when = run.finished_at || run.started_at;
      if (when) {
        const d = new Date(when);
        const kst = new Date(d.getTime() + 9 * 3600 * 1000);
        statusDetail = `${kst.toISOString().slice(0, 16).replace("T", " ")} KST`;
      }
    }
  } catch {}

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">정보공개 원문정보 수집 대시보드</h1>
        <p className="mt-2 text-base text-gray-600 leading-relaxed">정보공개포털에 공개된 원문정보를 자동으로 수집해 공개구분·기관·일자별로 정리합니다. 원문과 첨부파일은 각 기관의 공개 페이지에서 확인할 수 있습니다.</p>
      </section>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-[15px] font-medium text-gray-600">총 수집 문서{totalApprox ? " (약)" : ""}</h3>
          <p className="text-3xl font-bold text-primary-600 mt-1">
            {totalApprox ? "약 " : ""}
            {total.toLocaleString()}
          </p>
          {totalApprox ? (
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              PostgreSQL 추정치입니다. 정확한 count(*)는 이 규모에서 DB 제한 시간(4초)을 넘습니다.
            </p>
          ) : null}
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-[15px] font-medium text-gray-600">오늘 수집</h3>
          <p className="text-3xl font-bold text-primary-600 mt-1">
            {Number(todayTotal).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-[15px] font-medium text-gray-600">상태</h3>
          <p className="text-lg font-medium text-green-700 mt-1">{statusText}</p>
          {statusDetail ? <p className="text-sm text-gray-500 mt-1">{statusDetail}</p> : null}
        </div>
      </div>

      {/* Recent Documents */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">최근 수집 문서</h2>
          <Link
            href="/documents"
            className="inline-flex items-center min-h-[44px] text-sm text-primary-600 hover:underline"
          >
            전체 보기
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500 mb-4">최근 수집 목록을 불러오지 못했습니다.</p>
            <p className="text-base text-gray-600">
              문서 목록·통계 탭에서 다시 확인하거나, 수집기를 실행해 새로 수집하세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recent.map((doc: any) => (
              <DocumentCard key={doc.prdctn_instt_regist_no} doc={doc} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
