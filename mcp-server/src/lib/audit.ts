// lib/audit.ts — MCP 도구 호출 감사 기록
// 2026-12-18 (4차 보안 강화): 어떤 도구를 어떤 인자로 불렀는지 남긴다(감사 추적).
//   - 항상 stderr 로 한 줄 JSON (MCP stdio 서버는 stderr 가 로그 채널)
//   - OPEN_GOKR_AUDIT_LOG 가 있으면 그 파일에도 덧붙인다 (0600)
//   - 비밀값처럼 보이는 인자는 남기지 않는다
import fs from "node:fs";

export type AuditRecord = {
  ts: string;
  tool: string;
  ok: boolean;
  duration_ms: number;
  args?: Record<string, unknown>;
  error?: string;
};

const SECRET_KEY = /(^|_)(api_?key|key|token|secret|password|authorization)(_|$)/i;

export function summarizeArgs(args: Record<string, unknown> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!args || typeof args !== "object") return out;
  for (const [k, v] of Object.entries(args)) {
    if (SECRET_KEY.test(k)) { out[k] = "[redacted]"; continue; }
    if (typeof v === "string") out[k] = v.length > 120 ? `${v.slice(0, 120)}…` : v;
    else if (Array.isArray(v)) out[k] = `[${v.length} items]`;
    else if (v && typeof v === "object") out[k] = "[object]";
    else out[k] = v;
  }
  return out;
}

export function writeAudit(rec: AuditRecord): void {
  const line = JSON.stringify(rec) + "\n";
  try { process.stderr.write(line); } catch { /* 로그 채널이 닫혔을 때는 무시 */ }
  const path = (process.env.OPEN_GOKR_AUDIT_LOG || "").trim();
  if (!path) return;
  try { fs.appendFileSync(path, line, { mode: 0o600 }); } catch { /* 파일 실패로 도구 호출을 막지는 않는다 */ }
}

export async function audited<T>(
  tool: string,
  args: Record<string, unknown>,
  fn: () => Promise<T>
): Promise<T> {
  const started = Date.now();
  try {
    const result = await fn();
    writeAudit({
      ts: new Date().toISOString(),
      tool,
      ok: true,
      duration_ms: Date.now() - started,
      args: summarizeArgs(args),
    });
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    writeAudit({
      ts: new Date().toISOString(),
      tool,
      ok: false,
      duration_ms: Date.now() - started,
      args: summarizeArgs(args),
      error: message.slice(0, 200),
    });
    throw err;
  }
}
