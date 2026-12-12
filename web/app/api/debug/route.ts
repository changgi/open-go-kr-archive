import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * 진단용 — Supabase 연결과 집계 질의 전략별 소요 시간(ms)·결과를 돌려줍니다.
 * 2026-12-12: 대시보드 총계가 0으로 보인 원인이 statement timeout 이었으므로,
 * 어느 전략이 이 데이터 규모에서 실제로 돌아가는지 여기서 잽니다(문서 본문은 돌려주지 않음).
 */
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json({
      error: "Missing env vars",
      hasUrl: !!url,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    });
  }

  const supabase = createServerSupabase();
  const timed = async (fn: () => Promise<any>) => {
    const t0 = Date.now();
    try {
      const r = await fn();
      return { ms: Date.now() - t0, ...r };
    } catch (e: any) {
      return { ms: Date.now() - t0, err: e?.message || String(e) };
    }
  };

  const out: Record<string, any> = {
    ok: true,
    url: url.slice(0, 30) + "...",
    keyType: process.env.SUPABASE_SERVICE_ROLE_KEY ? "service" : "anon",
  };

  out.recentList = await timed(async () => {
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("collected_at", { ascending: false })
      .limit(10);
    return { rows: data?.length ?? 0, err: error?.message };
  });

  out.countExactHead = await timed(async () => {
    const { count, error } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true });
    return { count, err: error?.message };
  });

  out.countExactIndexed = await timed(async () => {
    const { count, error } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .gte("collected_at", "1970-01-01T00:00:00Z");
    return { count, err: error?.message };
  });

  out.countPlanned = await timed(async () => {
    const { count, error } = await supabase
      .from("documents")
      .select("id", { count: "planned", head: true });
    return { count, err: error?.message };
  });

  out.countEstimated = await timed(async () => {
    const { count, error } = await supabase
      .from("documents")
      .select("id", { count: "estimated", head: true });
    return { count, err: error?.message };
  });

  out.todayCount = await timed(async () => {
    const todayStr = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10) + "T00:00:00+09:00";
    const { count, error } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .gte("collected_at", todayStr);
    return { count, err: error?.message };
  });

  out.lastRun = await timed(async () => {
    const { data, error } = await supabase
      .from("collection_runs")
      .select("status, started_at, finished_at, total_collected")
      .order("started_at", { ascending: false })
      .limit(1);
    return { row: (data || [])[0] ?? null, err: error?.message };
  });

  return NextResponse.json(out);
}
