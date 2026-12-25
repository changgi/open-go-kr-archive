# 주간 유지보수 (WEEKLY_MAINTENANCE.md)

> 매주 한 번, 사람이 아니라 **에이전트가 돌려도 되는** 점검 목록. 결과는 숫자로 적는다(예: "First Load JS 194 → 188 kB").
> 규칙: 읽고 재는 것만 자동으로 한다. **커밋 · 푸시 · 배포 · 삭제는 사람의 승인 뒤에** 한다.
> 최종 갱신: 2026-12-25

## 체크리스트

- [ ] **죽은 코드(dead code)** — 아무도 부르지 않는 파일·함수·내보내기 목록과 줄 수를 센다. 대상: `collector/*.mjs`·`collector/*.py`, `web/lib/`, `mcp-server/src/` (미사용 판정은 grep 참조 0회 + 실행 경로 확인)
- [ ] **안 쓰는 의존성** — `web/package.json`·`mcp-server/package.json`·`collector/requirements.txt`에서 import 0회인 패키지 목록 (`@supabase/ssr` 등 실제 사용처 확인)
- [ ] **불안정 테스트(flaky)** — `npm --prefix mcp-server test`와 `python3 -m unittest discover -s collector/tests`를 3번 돌려 결과가 바뀌는 시험을 표시하고 원인을 한 줄 적는다 (기준: 5개·24개 전부 3/3 통과)
- [ ] **CI 시간** — `.github/workflows/mcp-test.yml`(목표 `ci_p90_minutes` ≤ 2분)과 `deploy-prebuilt.yml`의 최근 성공 실행 소요 시간을 `gh run list`로 읽어 지난주와 비교한다
- [ ] **번들 · 저장소 용량** — `npm --prefix web run build` 출력의 First Load JS 최댓값(`/stats` 194 kB 기준) · `docs/index.html` 크기(약 408 KB) · 저장소에서 큰 파일 TOP 5
- [ ] **문서 최신화** — README·PRODUCT.md·DESIGN.md·SECURITY.md의 숫자와 명령이 코드와 맞는가: `python3 scripts/verify_doc_sync.py --gate` (5/5 일치) · README 게이트 절의 시험 수·도구 수
- [ ] **의존성 · 보안** — `npm --prefix web outdated` · `npm --prefix mcp-server outdated` · `pip list --outdated`(collector)로 메이저 1개 이상 뒤진 패키지와 알려진 취약점을 적고, 커밋·문서에 비밀 키가 섞였는지 확인
- [ ] **남겨 둔 표시** — 코드의 TODO · FIXME · 임시 주석 개수와 지난주 대비 증감 (`grep -rnE 'TODO|FIXME|HACK|XXX' collector mcp-server/src web/app web/lib web/components scripts`)
- [ ] **크래시 · 오류 로그** — 지난주 GitHub Actions 실패 실행 상위 3개와 반복 오류 메시지, Vercel 함수 오류를 `gh run list --status failure`로 읽는다
- [ ] **게이트 자기시험** — `python3 scripts/gate_selftest.py` 7케이스 통과 (결함을 넣으면 실제로 멈추는가)
- [ ] **저장소 표준** — `python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .` **100/100 PASS**, `run --project .` **PASS** (`ready_ms` ≤ 5000ms)

## 보고 형식

| 항목 | 지난주 | 이번 주 | 조치(했나 / 사람이 정할 것) |
|---|---|---|---|
| 예: First Load JS 최댓값 | 194 kB | 194 kB | 변화 없음 |
| 예: mcp-test 성공 실행 | 50초 | 27초 | 변화 없음 |
| 예: 불안정 테스트 | 0 | 0 | 3/3 통과 |
