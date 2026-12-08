/**
 * 기록관리 3도구 「이어서 분석」 — `?q=` 계약(위성 4종·3도구와 같은 규칙).
 *
 *   <도구>/?q=<질의>
 *
 * - 질의는 제어문자 제거 → 공백 정리 → 120자 제한
 * - 링크는 encodeURIComponent — 화면에는 텍스트로만 쓰고 HTML 로 넣지 않는다
 */

export type HandoffTool = {
  key: "law" | "retention" | "nara";
  icon: string;
  label: string;
  short: string;
  base: string;
};

export const HANDOFF_TOOLS: HandoffTool[] = [
  {
    key: "law",
    icon: "⚖️",
    label: "법령 챗봇에서 조문 확인",
    short: "법령 챗봇",
    base: "https://archives-law-chatbot.onrender.com/",
  },
  {
    key: "retention",
    icon: "⏱️",
    label: "보존기간 판정기에서 판정",
    short: "보존기간 판정",
    base: "https://archive-bm-tools-web.archives.ai.kr/promo/",
  },
  {
    key: "nara",
    icon: "🏛️",
    label: "NARA 사례 검색",
    short: "NARA 사례",
    base: "https://nara-ai-project.archives.ai.kr/",
  },
];

/** 제어문자 제거 → 공백 정리 → 120자 제한 */
export function normalizeHandoffQuery(text?: string | null): string {
  return (text || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

/** 카드 하나의 대표 질의 — 제목(기록물명) 우선, 없으면 단위과제·기관명 */
export function docHandoffQuery(doc: {
  info_sj?: string | null;
  unit_job_nm?: string | null;
  proc_instt_nm?: string | null;
}): string {
  return normalizeHandoffQuery(doc.info_sj || doc.unit_job_nm || doc.proc_instt_nm || "");
}

export function handoffHref(tool: HandoffTool, query: string): string {
  return `${tool.base}?q=${encodeURIComponent(query)}`;
}
