# open-go-kr-archive — 제품 원칙 (PRODUCT.md)

> 사람과 AI가 **무엇을 왜 만드는지** 같은 기준으로 판단하게 하는 문서. 기능을 더하거나 판정 규칙을 바꾸기 전에 읽는다.
> 최종 갱신: 2026-12-25

## 문제 (Problem)

정보공개포털(open.go.kr)의 사전정보공표 원문정보는 검색 화면에서 한 건씩 열람하도록 만들어져 있다. 공공기관 정보공개 담당자는 문서마다 공개 여부를 판정할 때 정보공개법 제9조 제1항 제1~8호를 손으로 대조하고, 청구·이의신청·행정심판 서식과 기한은 따로 만든다. 연구자·언론인·데이터 분석가는 조건(키워드·기간·기관·공개구분)에 맞는 문서를 대량으로 모으기 어렵다.

이 저장소는 세 가지를 한곳에 모은다. ① 목록 조회 API → 상세 HTML → 파일 3단계 API를 따라 공개 문서만 수집하는 수집기, ② Supabase(Postgres)에 적재된 문서를 검색하는 Next.js 대시보드와 MCP 서버(stdio), ③ 브라우저 안에서 끝나는 공개 여부 판정·서식·기한 계산 쇼케이스(`docs/`).

## 사용자 (Users)

- **정보공개 담당자(공공기관)** — 원문 공개 여부를 판정하고, 검토의견서·청구서·이의신청서·행정심판 청구서와 법정 기한(D-day·.ics)을 만든다. 로그인 없이 쇼케이스와 대시보드를 연다.
- **데이터 운영자(개발자)** — Python/Node 수집기를 Supabase·GitHub Actions(6시간 크론)로 돌리고 MCP 서버를 같은 PC의 클라이언트(Claude Code·Desktop)에 연결한다.
- **연구자·분석가** — MCP 도구 `search_documents`·`get_document`·`get_collection_stats`로 수집된 공개 문서를 질의한다.

## 하지 않는 것 (Non-goals)

- **비공개·열람제한·국장급 전용 문서는 수집하지 않는다.** `can_download()` / `canDownload` 규칙으로 파일 요청 전에 거르고, 보류 건은 파일 요청 없이 `collection_log.csv`에 사유만 남긴다.
- **공개 여부의 최종 확정을 제품이 대신하지 않는다.** 판정은 규칙(제9조 제1항 제1~8호 대조)이 근거 호와 함께 후보를 내고, 확정은 담당자·법무가 한다. 모델은 요약·분류 후보만 낸다.
- **클라우드·GPU·외부 SaaS에 의존하는 판정 도구를 만들지 않는다.** 판정·서식·CSV·.ics·ZIP은 브라우저 안에서 생성하고(외부 전송 0B), 요약이 필요할 때만 로컬 sLLM(127.0.0.1)을 쓴다.
- **사용자 계정·로그인·과금 시스템은 범위 밖이다.** 대시보드 읽기는 Supabase RLS 공개 SELECT 정책만으로 열고, 쓰기는 서비스 키를 가진 수집기·워크플로만 한다.

## 성공 지표 (Success metrics)

숫자는 [docs/BENCHMARK.md](BENCHMARK.md)와 저장소 게이트의 실측값만 적는다. 재현 조건(표본·명령)을 함께 남긴다.

| 지표 | 현재 값 | 재는 방법 |
|---|---|---|
| 저장소 표준 게이트 | `agentic-repo-standard` lint **100/100 PASS** · run PASS | `python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .` |
| 보안 회귀 시험 | **5개 통과** (명령 주입·필터 주입·감사 로그 마스킹) | `npm --prefix mcp-server test` |
| 수집기 단위시험 | **24개 통과** (재시도·기관 망 차단 종료코드 75) | `python3 -m unittest discover -s collector/tests` |
| 게이트 자기시험 | **7케이스 통과** (결함 주입 시 실제로 멈추는가) | `python3 scripts/gate_selftest.py` |
| 문서–코드 수치 동기화 | **5/5 일치** (MCP 도구 4·리소스 2·시험 수) | `python3 scripts/verify_doc_sync.py --gate` |
| 서버 준비 시간 | `ready_ms` **≤ 5000ms** (verify.recipe.json 예산) | verify `run`의 실행 → health 200까지 잰 값 |
| CI 시간 | `ci_p90_minutes` **≤ 2분** (mcp-test 최근 성공 23~50초) | GitHub Actions 실행 이력 |
| 쇼케이스 판정·생성 | 프리셋 판정 중앙값 **46.3ms** · 통합 패키지 **30.8ms** · A4 브리핑 **32.5ms** · 생성 중 외부 전송 **0B** (2026-12-14, headless Chromium 1440×900) | `python3 bench/showcase_bench.py` |

- 판정의 정밀도·재현율은 **주장하지 않는다** — 규칙 기반이라 모델 정확도 지표가 의미를 갖지 않는다. 대신 프리셋 5건의 판정값과 근거 호를 그대로 공개한다.
- 아직 안 잰 것: 실제 기관 문서 20건으로 담당자 판단과의 일치율, 수집기 실측 처리량(건/분), 5,000건 배치의 브라우저 판정 시간.
