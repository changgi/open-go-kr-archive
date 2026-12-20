# -*- coding: utf-8 -*-
"""수집기 네트워크 내성 판정 단위시험 — 재시도 정책 · 기관 망 차단(75) 판정.

실행: python3 -m unittest discover -s collector/tests -v
의존: collector/requirements.txt (requests) — tqdm·supabase 는 없어도 이 시험은 돈다.
"""
from __future__ import annotations

import argparse
import io
import os
import random
import re
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

COLLECTOR_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = COLLECTOR_DIR.parent
if str(COLLECTOR_DIR) not in sys.path:
    sys.path.insert(0, str(COLLECTOR_DIR))

import requests  # noqa: E402

import ci_exit_gate  # noqa: E402
import open_go_kr_collector as collector  # noqa: E402


# ---------------------------------------------------------------------------
# 가짜 세션 — 시나리오 순서대로 예외를 던지거나 응답을 돌려준다
# ---------------------------------------------------------------------------

class FakeResponse:
    def __init__(self, status_code: int = 200, payload=None, text: str = ""):
        self.status_code = status_code
        self._payload = payload if payload is not None else {}
        self.text = text
        self.encoding = None

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.exceptions.HTTPError(f"{self.status_code} error")

    def json(self):
        return self._payload


class FakeSession:
    def __init__(self, effects):
        self.effects = list(effects)
        self.calls = []

    def request(self, method, url, **kwargs):
        self.calls.append({"method": method, "url": url, "kwargs": kwargs})
        if not self.effects:
            raise AssertionError("예상보다 많은 요청이 나갔다")
        item = self.effects.pop(0)
        if isinstance(item, BaseException):
            raise item
        return item


def make_collector(session) -> collector.OpenGoKrCollector:
    """__init__ 의 디렉터리 생성·Supabase 연결 없이 세션만 꽂은 수집기."""
    c = collector.OpenGoKrCollector.__new__(collector.OpenGoKrCollector)
    c.session = session
    c._blocked_streak = 0
    return c


# ---------------------------------------------------------------------------
# 1) 백오프 정책
# ---------------------------------------------------------------------------

class BackoffPolicyTest(unittest.TestCase):
    def test_schedule_is_the_agreed_exponential_sequence(self):
        self.assertEqual(collector.CONNECT_MAX_ATTEMPTS, 6)
        self.assertEqual(collector.CONNECT_BACKOFF_SECONDS, [5, 15, 45, 90, 120])
        self.assertEqual(
            len(collector.CONNECT_BACKOFF_SECONDS),
            collector.CONNECT_MAX_ATTEMPTS - 1,
            "시도 6회면 그 사이 대기는 5번이어야 한다",
        )
        self.assertEqual(collector.OTHER_MAX_ATTEMPTS, 3)
        self.assertEqual(collector.OTHER_BACKOFF_SECONDS, [2, 4])

    def test_jitter_bounds_are_20_percent_and_attempt_clamps(self):
        low = mock.Mock()
        low.uniform.return_value = -collector.CONNECT_BACKOFF_JITTER
        high = mock.Mock()
        high.uniform.return_value = collector.CONNECT_BACKOFF_JITTER
        for i, base in enumerate(collector.CONNECT_BACKOFF_SECONDS):
            self.assertAlmostEqual(collector.connection_backoff_seconds(i, low), round(base * 0.8, 1))
            self.assertAlmostEqual(collector.connection_backoff_seconds(i, high), round(base * 1.2, 1))
        # 범위 밖 attempt 는 양 끝으로 고정 (끝 = 120초)
        self.assertAlmostEqual(collector.connection_backoff_seconds(99, high), round(120 * 1.2, 1))
        self.assertAlmostEqual(collector.connection_backoff_seconds(-3, low), round(5 * 0.8, 1))

    def test_real_jitter_samples_stay_bounded(self):
        rng = random.Random(20261220)
        for i, base in enumerate(collector.CONNECT_BACKOFF_SECONDS):
            for _ in range(50):
                wait = collector.connection_backoff_seconds(i, rng)
                self.assertGreaterEqual(wait, base * 0.8 - 0.05)
                self.assertLessEqual(wait, base * 1.2 + 0.05)

    def test_request_budget_is_510_seconds(self):
        # 6회 × 30초 + (5+15+45+90+120) × 1.2 = 180 + 330 = 510초
        self.assertAlmostEqual(collector.connection_request_budget_seconds(), 510.0)

    def test_worst_case_abort_fits_workflow_step_timeout(self):
        workflow = (REPO_ROOT / ".github" / "workflows" / "collect.yml").read_text(encoding="utf-8")
        minutes = [int(m) for m in re.findall(r"timeout-minutes:\s*(\d+)", workflow)]
        self.assertTrue(minutes, "collect.yml 의 Run collector 스텝에 timeout-minutes 가 있어야 한다")
        step_timeout = min(minutes) * 60
        budget = collector.connection_request_budget_seconds()
        # 연속 중단 기준(2건) + 여유 1요청이 스텝 타임아웃 안에 들어와야 한다
        self.assertLessEqual((collector.NETWORK_BLOCK_ABORT_AFTER + 1) * budget, step_timeout)


# ---------------------------------------------------------------------------
# 2) 오류 분류
# ---------------------------------------------------------------------------

class ConnectionClassificationTest(unittest.TestCase):
    def test_connection_family_errors_are_connection_class(self):
        for exc in (
            requests.exceptions.ConnectTimeout("connect timed out"),
            requests.exceptions.ReadTimeout("read timed out"),
            requests.exceptions.ConnectionError("reset by peer"),
            requests.exceptions.SSLError("tls handshake"),
            requests.exceptions.ProxyError("proxy down"),
        ):
            self.assertTrue(collector.is_connection_error(exc), type(exc).__name__)

    def test_http_and_other_errors_are_not_connection_class(self):
        for exc in (
            requests.exceptions.HTTPError("500 Server Error"),
            requests.exceptions.TooManyRedirects("loop"),
            requests.exceptions.InvalidURL("bad url"),
            ValueError("code bug"),
        ):
            self.assertFalse(collector.is_connection_error(exc), type(exc).__name__)


# ---------------------------------------------------------------------------
# 3) _request 재시도 루프
# ---------------------------------------------------------------------------

class RequestRetryLoopTest(unittest.TestCase):
    URL = "https://www.open.go.kr/othicInfo/infoList/orginlInfoList.ajax"

    def _call(self, effects, method="POST", **kwargs):
        session = FakeSession(effects)
        c = make_collector(session)
        sleeps = []
        result = None
        error = None
        with mock.patch.object(collector.time, "sleep", side_effect=sleeps.append):
            try:
                with redirect_stdout(io.StringIO()):
                    result = c._request(method, self.URL, **kwargs)
            except BaseException as e:  # noqa: BLE001 — 시험에서 예외 종류를 확인한다
                error = e
        return c, session, sleeps, result, error

    def test_six_connection_timeouts_raise_network_blocked(self):
        effects = [requests.exceptions.ConnectTimeout("timed out") for _ in range(6)]
        c, session, sleeps, result, error = self._call(effects, data={"a": "1"})
        self.assertIsInstance(error, collector.NetworkBlockedError)
        self.assertEqual(len(session.calls), 6)
        self.assertEqual(c._blocked_streak, 1)
        self.assertEqual(len(sleeps), 5)
        for got, base in zip(sleeps, collector.CONNECT_BACKOFF_SECONDS):
            self.assertGreaterEqual(got, base * 0.8 - 0.05)
            self.assertLessEqual(got, base * 1.2 + 0.05)
        self.assertIsInstance(error.__cause__, requests.exceptions.ConnectTimeout)
        self.assertEqual(error.attempts, 6)
        # POST 본문과 30초 타임아웃이 그대로 전달된다 (수동 루프 — 어댑터 재시도 아님)
        self.assertEqual(session.calls[0]["kwargs"]["data"], {"a": "1"})
        self.assertEqual(session.calls[0]["kwargs"]["timeout"], collector.TIMEOUT)

    def test_read_timeout_counts_as_connection_class(self):
        effects = [requests.exceptions.ReadTimeout("slow") for _ in range(6)]
        c, session, sleeps, result, error = self._call(effects, method="GET")
        self.assertIsInstance(error, collector.NetworkBlockedError)
        self.assertEqual(len(session.calls), 6)
        self.assertEqual(len(sleeps), 5)

    def test_recovers_on_last_attempt_and_resets_streak(self):
        effects = [requests.exceptions.ConnectTimeout("t") for _ in range(5)]
        effects.append(FakeResponse(200))
        session = FakeSession(effects)
        c = make_collector(session)
        c._blocked_streak = 3  # 앞선 문서에서 쌓인 연속 실패
        sleeps = []
        with mock.patch.object(collector.time, "sleep", side_effect=sleeps.append):
            with redirect_stdout(io.StringIO()):
                resp = c._request("GET", self.URL)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(session.calls), 6)
        self.assertEqual(len(sleeps), 5)
        self.assertEqual(c._blocked_streak, 0, "성공 응답이 오면 연속 실패는 0으로 돌아간다")

    def test_http_status_errors_keep_short_backoff_and_are_not_blocked(self):
        effects = [FakeResponse(500), FakeResponse(500), FakeResponse(500)]
        c, session, sleeps, result, error = self._call(effects)
        self.assertIsInstance(error, requests.exceptions.HTTPError)
        self.assertNotIsInstance(error, collector.NetworkBlockedError)
        self.assertEqual(len(session.calls), 3)
        self.assertEqual(sleeps, [2, 4])
        self.assertEqual(c._blocked_streak, 0, "HTTP 오류는 기관 망 차단으로 세지 않는다")

    def test_connection_then_http_error_still_raises_http_error(self):
        effects = [requests.exceptions.ConnectTimeout("t")] + [FakeResponse(503)] * 3
        c, session, sleeps, result, error = self._call(effects)
        self.assertIsInstance(error, requests.exceptions.HTTPError)
        self.assertNotIsInstance(error, collector.NetworkBlockedError)
        self.assertEqual(len(session.calls), 4)
        self.assertEqual(sleeps[1:], [2, 4])


# ---------------------------------------------------------------------------
# 4) 실행 루프의 기관 망 차단 중단 정책
# ---------------------------------------------------------------------------

DETAIL_HTML = (
    "var result = {docNo:'D1', infoSj:'문서', oppSeCd:'3', prdnDt:'20261201', nstCd:'E'};\n"
    "var currViewPage = 1;"
)


class RunAbortPolicyTest(unittest.TestCase):
    def _item(self, i: int) -> dict:
        return {
            "PRDCTN_INSTT_REGIST_NO": f"R{i}",
            "PRDCTN_DT": "20261201",
            "INSTT_SE_CD": "E",
            "INFO_SJ": f"제목{i}",
        }

    def _args(self, out_dir: Path, count: int) -> argparse.Namespace:
        return argparse.Namespace(
            keyword="", start_date="20261201", end_date="20261220",
            instt_cd="", instt_se_cd="", othbc_se_cd="",
            max_count=count, delay=0, skip_files=True, zip=False,
            output_dir=out_dir,
        )

    def _collector(self, session, out_dir: Path, count: int) -> collector.OpenGoKrCollector:
        c = make_collector(session)
        c.args = self._args(out_dir, count)
        c.output_dir = out_dir
        c.today = "20261220"
        c.log_rows = []
        c.supabase = None
        return c

    def test_two_blocked_documents_in_a_row_abort_the_run(self):
        count = 3
        list_payload = {"rtnTotal": count, "rtnList": [self._item(i) for i in range(1, count + 1)]}
        effects = [FakeResponse(200, list_payload)] + [
            requests.exceptions.ConnectTimeout("timed out") for _ in range(12)
        ]
        session = FakeSession(effects)
        with tempfile.TemporaryDirectory() as td:
            out_dir = Path(td)
            c = self._collector(session, out_dir, count)
            with mock.patch.object(collector.time, "sleep"):
                with redirect_stdout(io.StringIO()):
                    with self.assertRaises(collector.NetworkBlockedError):
                        c.run()
            log_text = (out_dir / "collection_log.csv").read_text(encoding="utf-8-sig")
        self.assertEqual(c._blocked_streak, 2)
        self.assertEqual(len(session.calls), 1 + 6 + 6, "목록 1회 + 문서 2건 × 6회 연결 시도")
        self.assertEqual(log_text.count("연결차단"), 2, "건너뛴 문서마다 로그에 흔적을 남긴다")

    def test_single_blocked_document_does_not_abort_and_streak_resets(self):
        count = 2
        list_payload = {"rtnTotal": count, "rtnList": [self._item(i) for i in range(1, count + 1)]}
        effects = (
            [FakeResponse(200, list_payload)]
            + [requests.exceptions.ConnectTimeout("timed out") for _ in range(6)]
            + [FakeResponse(200, text=DETAIL_HTML)]
        )
        session = FakeSession(effects)
        with tempfile.TemporaryDirectory() as td:
            out_dir = Path(td)
            c = self._collector(session, out_dir, count)
            with mock.patch.object(collector.time, "sleep"):
                with redirect_stdout(io.StringIO()):
                    c.run()  # 예외 없이 끝나야 한다
            log_text = (out_dir / "collection_log.csv").read_text(encoding="utf-8-sig")
        self.assertEqual(c._blocked_streak, 0)
        self.assertEqual(len(session.calls), 1 + 6 + 1)
        self.assertIn("연결차단", log_text)
        self.assertIn("메타만저장", log_text)

    def test_main_maps_network_block_to_exit_75(self):
        blocked = collector.NetworkBlockedError(
            "https://www.open.go.kr/x", 6, requests.exceptions.ConnectTimeout("t")
        )
        with tempfile.TemporaryDirectory() as td:
            args = ["-o", td, "-n", "1", "-s", "20260101", "-e", "20260102"]
            with mock.patch.dict(os.environ, {"SUPABASE_URL": "", "SUPABASE_SERVICE_KEY": ""}):
                with mock.patch.object(collector.OpenGoKrCollector, "run", side_effect=blocked):
                    with redirect_stdout(io.StringIO()):
                        rc = collector.main(args)
        self.assertEqual(rc, 75)
        self.assertEqual(rc, collector.EXIT_NETWORK_BLOCKED)

    def test_main_does_not_swallow_other_errors(self):
        with tempfile.TemporaryDirectory() as td:
            args = ["-o", td, "-n", "1", "-s", "20260101", "-e", "20260102"]
            with mock.patch.dict(os.environ, {"SUPABASE_URL": "", "SUPABASE_SERVICE_KEY": ""}):
                with mock.patch.object(collector.OpenGoKrCollector, "run", side_effect=ValueError("code bug")):
                    with self.assertRaises(ValueError):
                        collector.main(args)


# ---------------------------------------------------------------------------
# 5) 워크플로 종료코드 판정 (ci_exit_gate.py)
# ---------------------------------------------------------------------------

class ExitGateTest(unittest.TestCase):
    def test_verdicts(self):
        self.assertEqual(ci_exit_gate.verdict(0), "ok")
        self.assertEqual(ci_exit_gate.verdict(75), "network_blocked")
        self.assertEqual(ci_exit_gate.verdict(1), "failed")
        self.assertEqual(ci_exit_gate.verdict(2), "failed")
        self.assertEqual(ci_exit_gate.verdict(137), "failed")

    def test_exit_code_constant_matches_collector(self):
        self.assertEqual(ci_exit_gate.EXIT_NETWORK_BLOCKED, collector.EXIT_NETWORK_BLOCKED)
        self.assertEqual(collector.EXIT_NETWORK_BLOCKED, 75)

    def test_zero_passes_silently(self):
        out = io.StringIO()
        with redirect_stdout(out):
            rc = ci_exit_gate.main(["0"])
        self.assertEqual(rc, 0)
        self.assertEqual(out.getvalue(), "")
        self.assertEqual(ci_exit_gate.warning_line(), ci_exit_gate.warning_line())

    def test_75_warns_and_passes_with_summary_trace(self):
        with tempfile.TemporaryDirectory() as td:
            summary = Path(td) / "summary.md"
            summary.write_text("# 기존 요약\n", encoding="utf-8")
            out = io.StringIO()
            with mock.patch.dict(os.environ, {"GITHUB_STEP_SUMMARY": str(summary)}):
                with redirect_stdout(out):
                    rc = ci_exit_gate.main(["75"])
            text = out.getvalue()
            self.assertEqual(rc, 0, "기관 망 차단은 실패로 남기지 않는다")
            self.assertIn("::warning", text)
            self.assertIn("exit 75", text)
            body = summary.read_text(encoding="utf-8")
            self.assertTrue(body.startswith("# 기존 요약\n"), "요약에 덧붙인다 — 기존 내용을 지우지 않는다")
            self.assertIn("기관 망 차단", body)
            self.assertIn("collector 종료코드 75", body)
            self.assertIn("시각(UTC)", body)

    def test_75_without_summary_target_still_warns(self):
        env = {k: v for k, v in os.environ.items() if k != "GITHUB_STEP_SUMMARY"}
        out = io.StringIO()
        with mock.patch.dict(os.environ, env, clear=True):
            with redirect_stdout(out):
                rc = ci_exit_gate.main(["75"])
        self.assertEqual(rc, 0)
        self.assertIn("::warning", out.getvalue())

    def test_real_failure_passes_rc_through(self):
        out = io.StringIO()
        with redirect_stdout(out):
            self.assertEqual(ci_exit_gate.main(["1"]), 1)
            self.assertEqual(ci_exit_gate.main(["137"]), 137)
        self.assertIn("[판정] collector 실패(exit 1)", out.getvalue())

    def test_bad_usage_is_an_error(self):
        err = io.StringIO()
        with redirect_stderr(err):
            self.assertEqual(ci_exit_gate.main([]), 2)
            self.assertEqual(ci_exit_gate.main(["abc"]), 2)
            self.assertEqual(ci_exit_gate.main(["0", "1"]), 2)
        self.assertIn("usage:", err.getvalue())

    def test_workflow_wires_the_gate_and_step_timeout(self):
        workflow = (REPO_ROOT / ".github" / "workflows" / "collect.yml").read_text(encoding="utf-8")
        self.assertIn('python collector/ci_exit_gate.py "$rc"', workflow)
        self.assertRegex(workflow, r"timeout-minutes:\s*\d+")


if __name__ == "__main__":
    unittest.main()
