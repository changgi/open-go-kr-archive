import { z } from "zod";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import fs from "node:fs";

const execFileAsync = promisify(execFile);

export const collectDocumentsSchema = z.object({
  keyword: z.string().optional().describe("검색 키워드"),
  maxCount: z.number().default(50).describe("최대 수집 건수 (기본 50)"),
  startDate: z.string().optional().describe("시작일 (YYYY-MM-DD)"),
  endDate: z.string().optional().describe("종료일 (YYYY-MM-DD)"),
});

export type CollectDocumentsInput = z.infer<typeof collectDocumentsSchema>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type CollectArgs = {
  keyword?: string;
  maxCount: number;
  startDate?: string;
  endDate?: string;
};

function assertDate(name: string, value: string | undefined): string | undefined {
  if (value === undefined || value === "") return undefined;
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(value))) {
    throw new Error(`${name} 형식이 올바르지 않습니다 (YYYY-MM-DD)`);
  }
  return value;
}

/**
 * 수집기 인자를 검증하고 CLI 인자 배열로 만든다.
 * 2026-12-18 (4차 보안 강화): 예전에는 셸 문자열을 만들어 exec() 로 돌려
 * keyword 의 `"`·`;`·`$()` 가 그대로 실행됐다(CWE-78). 이제 셸을 거치지 않고
 * 인자 배열(arguments)로만 넘긴다.
 */
export function buildCollectArgs(input: CollectDocumentsInput): {
  keyword?: string;
  maxCount: number;
  startDate?: string;
  endDate?: string;
  args: string[];
} {
  let keyword = (input.keyword ?? "").trim();
  if (keyword.length > 100) throw new Error("keyword 는 100자 이내여야 합니다");
  // 셸은 거치지 않지만, 수집기 argparse 가 옵션으로 오해하지 않게 '-' 시작은 막는다
  if (keyword.startsWith("-")) throw new Error("keyword 는 '-' 로 시작할 수 없습니다");
  if (/[\u0000-\u001f]/.test(keyword)) throw new Error("keyword 에 제어문자가 있습니다");

  let maxCount = Number.isFinite(input.maxCount) ? Math.trunc(input.maxCount) : 50;
  maxCount = Math.min(Math.max(maxCount, 1), 500);

  const startDate = assertDate("startDate", input.startDate);
  const endDate = assertDate("endDate", input.endDate);

  const args: string[] = [];
  if (keyword) args.push("-k", keyword);
  args.push("-n", String(maxCount));
  if (startDate) args.push("-s", startDate);
  if (endDate) args.push("-e", endDate);

  return { keyword: keyword || undefined, maxCount, startDate, endDate, args };
}

export async function collectDocuments(input: CollectDocumentsInput) {
  const clean = buildCollectArgs(input);
  const browserCollector = path.resolve(__dirname, "../../../collector/browser_collect.mjs");
  const pythonCollector = path.resolve(__dirname, "../../../collector/open_go_kr_collector.py");

  const useBrowser = fs.existsSync(browserCollector);
  const runtime = useBrowser ? "node" : "python";
  const script = useBrowser ? browserCollector : pythonCollector;

  try {
    // shell: false (execFile) — 인자 하나하나가 그대로 전달된다
    const { stdout, stderr } = await execFileAsync(runtime, [script, ...clean.args], {
      timeout: 300000,
      env: { ...process.env },
      shell: false,
    });

    return {
      success: true,
      message: "수집이 완료되었습니다.",
      stdout: stdout.slice(-2000),
      stderr: stderr ? stderr.slice(-1000) : undefined,
    };
  } catch (error: any) {
    return {
      success: false,
      message: `수집 실패: ${error.message}`,
      stderr: error.stderr?.slice(-1000),
    };
  }
}
