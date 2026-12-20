#!/usr/bin/env python3
"""collector 종료코드 판정 — 기관 망 차단(75)은 경고만 남기고 통과시킨다.

Scheduled Collection 워크플로(.github/workflows/collect.yml)가
collector/open_go_kr_collector.py 실행 뒤 종료코드를 이 스크립트에 넘긴다.

  rc=0   → 통과 (exit 0)
  rc=75  → 기관 망 차단 추정 — ::warning:: 주석 + GITHUB_STEP_SUMMARY 기록, 통과 (exit 0)
  그 외  → 실제 오류 — 그대로 실패 (exit rc)

조용히 넘긴 회차도 흔적이 남게, 요약(GITHUB_STEP_SUMMARY)에 시각과 원인을 적는다.
"""
from __future__ import annotations

import os
import sys
from datetime import datetime, timezone
from typing import List, Optional

# collector/open_go_kr_collector.py 의 EXIT_NETWORK_BLOCKED 와 같은 값 (단위시험이 일치를 고정)
EXIT_NETWORK_BLOCKED = 75

VERDICT_OK = "ok"
VERDICT_NETWORK_BLOCKED = "network_blocked"
VERDICT_FAILED = "failed"


def verdict(rc: int) -> str:
    """collector 종료코드 → 워크플로 판정."""
    if rc == 0:
        return VERDICT_OK
    if rc == EXIT_NETWORK_BLOCKED:
        return VERDICT_NETWORK_BLOCKED
    return VERDICT_FAILED


def warning_line() -> str:
    """GitHub Actions 경고 주석(워크플로 실행 화면에 노란 줄로 보인다)."""
    return (
        "::warning title=기관 망 차단으로 수집 건너뜀::"
        "www.open.go.kr 연결 타임아웃 반복(exit 75) — 이번 회차는 건너뜁니다."
    )


def summary_markdown(now: Optional[str] = None) -> str:
    """GITHUB_STEP_SUMMARY 에 붙일 마크다운 — 건너뛴 회차의 흔적."""
    stamp = now or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return "\n".join(
        [
            "### ⚠️ Scheduled Collection 건너뜀 — 기관 망 차단 추정",
            "",
            f"- 시각(UTC): {stamp}",
            "- 원인: www.open.go.kr 연결 타임아웃 반복 — collector 종료코드 75",
            "- 이번 회차는 경고만 남기고 통과 처리했습니다. 다음 정기 실행(6시간 뒤)이 다시 시도합니다.",
            "- 같은 실패가 여러 회차 이어지면 기관 포털의 러너 IP 차단 여부를 확인하세요.",
            "",
        ]
    )


def main(argv: Optional[List[str]] = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    if len(args) != 1 or not args[0].isdigit():
        # 잘못 부른 것 자체가 워크플로 오류다 — 조용히 넘기지 않는다.
        print("usage: ci_exit_gate.py <collector exit code>", file=sys.stderr)
        return 2
    rc = int(args[0])
    v = verdict(rc)

    if v == VERDICT_OK:
        return 0

    if v == VERDICT_NETWORK_BLOCKED:
        print(warning_line())
        summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
        if summary_path:
            with open(summary_path, "a", encoding="utf-8") as fh:
                fh.write(summary_markdown() + "\n")
        print("[판정] 기관 망 차단 추정(exit 75) — 경고만 남기고 통과 처리")
        return 0

    print(f"[판정] collector 실패(exit {rc}) — 그대로 실패 처리")
    return rc if rc > 0 else 1


if __name__ == "__main__":
    sys.exit(main())
