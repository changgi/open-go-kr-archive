import Link from "next/link";
import { OPP_SE_LABELS, formatDate } from "@/lib/types";
import { HANDOFF_TOOLS, docHandoffQuery, handoffHref } from "@/lib/handoff";

export default function DocumentCard({ doc }: { doc: any }) {
  const oppLabel = OPP_SE_LABELS[doc.opp_se_cd || ""] || doc.opp_se_cd || "-";
  const badgeColor =
    doc.opp_se_cd === "1"
      ? "bg-green-100 text-green-800"
      : doc.opp_se_cd === "2"
        ? "bg-yellow-100 text-yellow-800"
        : "bg-red-100 text-red-800";

  // 카드 전체를 링크로 감싸면 「이어서 분석」 링크와 앵커가 겹친다 → 카드는 article,
  // 제목이 상세 페이지로 가는 링크다.
  const q = docHandoffQuery(doc);

  return (
    <article className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-gray-900 line-clamp-2 flex-1">
          <Link
            href={`/documents/${doc.prdctn_instt_regist_no}`}
            className="hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
          >
            {doc.info_sj || "(제목 없음)"}
          </Link>
        </h3>
        <div className="flex items-center gap-1.5 shrink-0">
          {doc.doc_type && (
            <span className={`px-1.5 py-0.5 rounded text-xs ${
              doc.doc_type === '내부결재' ? 'bg-gray-100 text-gray-700' : 'bg-blue-50 text-blue-700'
            }`}>{doc.doc_type}</span>
          )}
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${badgeColor}`}>
            {oppLabel}
          </span>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
        <span>{doc.proc_instt_nm || "-"}</span>
        <span>{formatDate(doc.prdctn_dt)}</span>
        {doc.doc_no && <span>#{doc.doc_no}</span>}
        {doc.file_count > 0 && <span>파일 {doc.file_count}개</span>}
      </div>
      {doc.one_line_summary && (
        <p className="mt-1.5 text-[15px] text-gray-600 line-clamp-2 leading-relaxed">{doc.one_line_summary}</p>
      )}
      {doc.keywords && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {doc.keywords.split(',').slice(0, 3).map((kw: string, i: number) => kw.trim() && (
            <span key={i} className="text-[11px] px-1.5 py-0.5 bg-gray-50 text-gray-600 rounded border">{kw.trim()}</span>
          ))}
        </div>
      )}

      {/* 이어서 분석 — 기록물명(제목)을 ?q= 로 그대로 넘긴다 */}
      {q && (
        <div className="mt-2 pt-1 border-t border-gray-100 flex flex-wrap items-center gap-x-1 gap-y-0">
          <span className="text-[11px] text-gray-400 mr-0.5">이어서 분석</span>
          {HANDOFF_TOOLS.map((tool) => (
            <a
              key={tool.key}
              href={handoffHref(tool, q)}
              target="_blank"
              rel="noopener noreferrer"
              title={tool.label}
              className="inline-flex items-center gap-1 min-h-[44px] px-1.5 rounded text-[11px] text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
            >
              <span aria-hidden="true">{tool.icon}</span>
              <span>{tool.short}</span>
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
