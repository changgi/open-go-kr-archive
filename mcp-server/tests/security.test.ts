// tests/security.test.ts — 4차 보안 강화 회귀 시험 (tsx --test)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { buildCollectArgs } from "../src/tools/collect.js";
import { sanitizeOrTerm, isValidDate, clampRange } from "../src/lib/query.js";
import { audited, summarizeArgs, writeAudit } from "../src/lib/audit.js";

test("collect 인자 — 셸 문자열이 아니라 인자 배열로 전달된다(명령 주입 차단)", () => {
  const payload = 'x"; touch /tmp/pwned; echo "';
  const out = buildCollectArgs({ keyword: payload, maxCount: 50 });
  // 셸에 넘기지 않으므로 인자 하나로 그대로 들어간다 — ; 나 $() 가 실행되지 않는다
  assert.deepEqual(out.args, ["-k", payload, "-n", "50"]);
});

test("collect 인자 — 날짜·maxCount·keyword 검증", () => {
  const ok = buildCollectArgs({ keyword: "기록물", maxCount: 999, startDate: "2026-12-01", endDate: "2026-12-18" });
  assert.deepEqual(ok.args, ["-k", "기록물", "-n", "500", "-s", "2026-12-01", "-e", "2026-12-18"]);
  assert.throws(() => buildCollectArgs({ keyword: "", maxCount: 10, startDate: "2026/12/01" }));
  assert.throws(() => buildCollectArgs({ keyword: "", maxCount: 10, endDate: "yesterday" }));
  assert.throws(() => buildCollectArgs({ keyword: "--help", maxCount: 10 }));
  assert.throws(() => buildCollectArgs({ keyword: "a\u0000b", maxCount: 10 }));
  assert.throws(() => buildCollectArgs({ keyword: "k".repeat(101), maxCount: 10 }));
  assert.equal(buildCollectArgs({ keyword: "", maxCount: 0 }).maxCount, 1);
});

test("search keyword — PostgREST or() 필터 주입 문자를 지우고 와일드카드를 이스케이프", () => {
  assert.equal(sanitizeOrTerm("기록물"), "기록물");
  const injected = sanitizeOrTerm("a,proc_instt_nm.neq.x),info_sj.ilike.%");
  assert.equal(/[(),]/.test(injected.replace(/\\[%_]/g, "")), false);
  assert.equal(sanitizeOrTerm("50%_off"), "50\\%\\_off");
  assert.equal(sanitizeOrTerm("x".repeat(200)).length, 80);
});

test("날짜·범위 검증", () => {
  assert.equal(isValidDate("2026-12-18"), true);
  assert.equal(isValidDate("2026-13-40"), false);
  assert.equal(isValidDate("18-12-2026"), false);
  assert.deepEqual(clampRange(9999, -5), { limit: 100, offset: 0 });
  assert.deepEqual(clampRange(0, 10), { limit: 1, offset: 10 });
});

test("감사 기록 — 비밀값 인자는 가리고, 파일에 JSON 한 줄로 남긴다", async () => {
  const tmp = path.join(os.tmpdir(), `ogk-audit-${process.pid}-${Date.now()}.log`);
  const prev = process.env.OPEN_GOKR_AUDIT_LOG;
  process.env.OPEN_GOKR_AUDIT_LOG = tmp;
  try {
    assert.deepEqual(summarizeArgs({ keyword: "기록물", apiKey: "secret", token: "t" }),
      { keyword: "기록물", apiKey: "[redacted]", token: "[redacted]" });
    const value = await audited("search_documents", { keyword: "기록물", limit: 20 }, async () => 42);
    assert.equal(value, 42);
    const lines = fs.readFileSync(tmp, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    assert.equal(lines.length, 1);
    assert.equal(lines[0].tool, "search_documents");
    assert.equal(lines[0].ok, true);
    assert.equal(lines[0].args.keyword, "기록물");

    await assert.rejects(() => audited("collect_documents", {}, async () => { throw new Error("boom"); }));
    const after = fs.readFileSync(tmp, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    assert.equal(after[1].ok, false);
    assert.equal(after[1].error, "boom");
    writeAudit({ ts: new Date().toISOString(), tool: "x", ok: true, duration_ms: 1 });
  } finally {
    if (prev === undefined) delete process.env.OPEN_GOKR_AUDIT_LOG; else process.env.OPEN_GOKR_AUDIT_LOG = prev;
    fs.rmSync(tmp, { force: true });
  }
});
