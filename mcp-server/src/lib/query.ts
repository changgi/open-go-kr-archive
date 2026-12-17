// lib/query.ts — Supabase(PostgREST) 질의에 사용자 입력을 넣기 전 정리하는 순수 함수
// 2026-12-18 (4차 보안 강화): keyword 가 `.or()` 필터 문자열에 그대로 들어가
// `,`·`(`·`)` 로 다른 조건을 덧붙일 수 있었다(PostgREST 필터 주입). 형식 문자를 지우고
// LIKE 와일드카드(% _)는 이스케이프한다.

export function sanitizeOrTerm(value: string, maxLen = 80): string {
  const cleaned = String(value ?? "")
    .slice(0, maxLen)
    .replace(/[(),*."'\\]/g, " ")
    .trim();
  // ilike 패턴에서 % 와 _ 는 와일드카드 — 사용자가 친 글자 그대로 찾도록 이스케이프
  return cleaned.replace(/[%_]/g, "\\$&");
}

export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export function clampRange(limit: unknown, offset: unknown): { limit: number; offset: number } {
  const l = Number.isFinite(Number(limit)) ? Math.trunc(Number(limit)) : 20;
  const o = Number.isFinite(Number(offset)) ? Math.trunc(Number(offset)) : 0;
  return { limit: Math.min(Math.max(l, 1), 100), offset: Math.max(o, 0) };
}
