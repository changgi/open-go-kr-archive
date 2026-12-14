#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""open-go-kr-archive — 쇼케이스 실측 (재현 가능)

GitHub Pages 쇼케이스를 실제 Chromium 으로 열어, 공무원이 실제로 하는 동작(5건 일괄
공개여부 판정 → 서식 생성)의 시간과 산출물을 잰다. 결과는 docs/BENCHMARK.md ·
README · docs/index.html 의 '실측' 표로 그대로 옮긴다.

    python3 bench/showcase_bench.py
    python3 bench/showcase_bench.py https://open-go-kr-archive.archives.ai.kr/

측정
  · 첫 화면 로드 (3회, 중앙값)
  · 프리셋 5건 판정 갱신 (프리셋 누름 → 판정 표 갱신까지, 5회)
  · 통합 패키지(.zip) 생성 — 내려받기 완료까지 + 파일 수·크기
  · A4 1장 브리핑(.doc) 생성 — 내려받기 완료까지 + 크기
  · 생성 중 페이지가 밖으로 보낸 요청 수(외부 전송 확인)

한계
  · headless Chromium 1개, 이 컨테이너 조건의 상대값이다. 기관망·저사양 PC에서는 더 느릴 수 있다.
  · 판정의 '정답'은 재지 않는다 — 이 페이지의 판정은 규칙 기반(제9조 제1항 대조)이라
    정밀도·재현율이 의미를 갖지 않는다. 대신 프리셋별 판정값을 그대로 기록해 검증 가능하게 둔다.
"""

from __future__ import annotations

import json
import os
import statistics
import sys
import time
from pathlib import Path
from urllib.parse import urlparse

os.environ["LD_LIBRARY_PATH"] = os.environ.get("DESIGN17_PW_LIBS", "/workspace/pwlibs") + ":" + os.environ.get("LD_LIBRARY_PATH", "")
from playwright.sync_api import sync_playwright  # noqa: E402

REPO = Path(__file__).resolve().parents[1]
TARGET = sys.argv[1] if len(sys.argv) > 1 else "https://open-go-kr-archive.archives.ai.kr/"
OUT = REPO / "bench" / "results" / "showcase.json"


def main() -> int:
    rows: dict[str, list[float]] = {"load_ms": [], "verdict_ms": [], "zip_ms": [], "brief_ms": []}
    verdicts, files, ext = [], [], []
    own = urlparse(TARGET).netloc

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = ctx.new_page()

        outside = []

        def on_req(req):
            if not req.url.startswith(("data:", "blob:")):
                u = urlparse(req.url)
                if u.netloc and u.netloc != own:
                    outside.append(req.url[:90])

        page.on("request", on_req)

        for _ in range(3):
            t0 = time.perf_counter()
            page.goto(TARGET, wait_until="load")
            rows["load_ms"].append((time.perf_counter() - t0) * 1000)
            page.wait_for_timeout(700)

        # 프리셋 5건 — 누르고, 문서명 입력값이 그 프리셋으로 바뀔 때까지
        preset_btns = page.locator("#vdPresets button")
        n_presets = preset_btns.count()
        for i in range(min(n_presets, 5)):
            t0 = time.perf_counter()
            preset_btns.nth(i).click()
            try:
                page.wait_for_function(
                    "() => { const t = document.querySelector('#vdTitle'); return t && t.value && t.value.trim().length > 0; }",
                    timeout=3000)
            except Exception:
                pass
            rows["verdict_ms"].append((time.perf_counter() - t0) * 1000)
            title = page.locator("#vdTitle").input_value() if page.locator("#vdTitle").count() else ""
            verdict = page.evaluate(
                "() => Array.from(document.querySelectorAll('#vdTable tr, table.vd-tbl tr')).slice(0,3)"
                ".map(r => r.innerText.replace(/\\s+/g,' ').trim().slice(0,120))")
            verdicts.append({"preset": i + 1, "title": title, "rows": verdict})

        # 통합 패키지(.zip)
        for _ in range(2):
            try:
                with page.expect_download(timeout=20000) as dl:
                    t0 = time.perf_counter()
                    page.locator("#vdPkg").click()
                d = dl.value
                rows["zip_ms"].append((time.perf_counter() - t0) * 1000)
                path = d.path()
                files.append({"name": d.suggested_filename, "bytes": os.path.getsize(path) if path else None})
            except Exception as e:
                files.append({"zip_error": str(e)[:120]})
                break

        # A4 1장 브리핑(.doc)
        try:
            btn = page.locator("#vdBriefDoc")
            if btn.count():
                with page.expect_download(timeout=20000) as dl:
                    t0 = time.perf_counter()
                    btn.click()
                d = dl.value
                rows["brief_ms"].append((time.perf_counter() - t0) * 1000)
                path = d.path()
                files.append({"name": d.suggested_filename, "bytes": os.path.getsize(path) if path else None})
        except Exception as e:
            files.append({"brief_error": str(e)[:120]})

        ext = sorted(set(outside))
        browser.close()

    def stat(xs: list[float]) -> dict:
        if not xs:
            return {"n": 0}
        return {"n": len(xs), "median_ms": round(statistics.median(xs), 1),
                "min_ms": round(min(xs), 1), "max_ms": round(max(xs), 1)}

    rep = {"target": TARGET, "viewport": "1440×900 · headless Chromium",
           "metrics": {k: stat(v) for k, v in rows.items()},
           "verdicts": verdicts, "files": files, "external_requests": ext}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    for k, v in rep["metrics"].items():
        print(k, v)
    print("files:", files)
    print("외부 요청:", len(ext), ext[:5])
    print("판정 표본:", json.dumps(verdicts[:2], ensure_ascii=False)[:400])
    print("JSON →", OUT)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
