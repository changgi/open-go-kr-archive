# open.go.kr 원문정보 자동 수집 시스템

> **공공기관 정보공개 담당자의 반복 업무: 원문 한 건씩 열어 공개 여부 판단하던 일 → 한 화면 판정과 서식.**
> 프리셋 적용·판정 46ms · 통합 패키지(.zip) 31ms · A4 1장 브리핑(.doc) 33ms · 외부 전송 0B (2026-12-14 실측)
> 판정은 정보공개법 제9조 제1항 제1~8호 대조 — 근거 호를 같이 보여 주고, 확정은 담당자가 합니다.

### 공공 실무자가 먼저 묻는 세 가지 — 이 저장소의 답

| 실무자의 걱정 | Before | After (이 저장소) |
|---|---|---|
| **① 인수인계 제로** — 담당자가 바뀌면 또 처음부터? | 담당자 개인 PC·엑셀·메일에 판정 기준이 남아, 발령 한 번에 끊긴다 | **서버도 벤더 종속도 없다** — `docs/`를 내부 웹서버에 올리면 URL 하나로 끝. 수집기는 단일 파일 CLI, 판정 기준은 페이지 안 함수(`can_download()`)에 그대로 남는다. 다음 담당자는 링크만 열면 같은 판정을 본다 |
| **② 망분리·예산 0원** — GPU·클라우드 결제 없이 되나? | 외부 SaaS 판정 도구는 못 쓰고, GPU 서버 예산은 없다 | **GPU 0 · 클라우드 0**: 판정·서식 6종·CSV·.ics·ZIP이 전부 브라우저 안에서 생성(외부 전송 **0B**). 요약이 필요할 때만 이 PC의 로컬 오픈 모델(Ollama·vLLM, 127.0.0.1) |
| **③ 실패 방지** — 감사·민원에서 틀리면? | 사람이 조문을 눈으로 대조하다 사유를 빠뜨리고, 생성형 AI가 지어낸 문장이 서식에 들어간다 | 판정은 **규칙(제9조 제1항 제1~8호)** 이 하고, 결과에 **근거 호**를 함께 출력한다. 사유를 못 찾으면 "사유 미확인"으로 남겨 재검토로 돌린다. 서식은 규칙이 채우고 확정은 담당자·법무가 한다(모델은 판정하지 않음) |

> 판정의 정답률은 주장하지 않습니다 — 규칙 기반이라 정밀도·재현율이 의미를 갖지 않습니다. 프리셋 5건의 판정값을 그대로 공개해 검증 가능하게 두었습니다([docs/BENCHMARK.md](docs/BENCHMARK.md)).

정보공개포털(open.go.kr)의 **사전정보공표 원문정보**를 자동으로 수집·구조화·적재하고, 웹 대시보드와 MCP 서버 양쪽에서 검색할 수 있게 만든 시스템입니다.

Python 수집기(단일 파일 CLI) · Node 고속 수집기(병렬·연월 분할) · Supabase(Postgres) · MCP 서버(TypeScript, stdio) · Next.js 대시보드로 구성됩니다.

| 구분 | 주소 |
|---|---|
| 🖥 **웹 대시보드 (Vercel)** | <https://open-go-kr-archive.vercel.app> |
| 📚 **문서·쇼케이스 (GitHub Pages)** | <https://changgi.github.io/open-go-kr-archive/> |
| 🌐 **영문 보기 (EN)** | <https://changgi.github.io/open-go-kr-archive/?lang=en> |
| 🧭 아키텍처 | [docs/architecture.html](docs/architecture.html) |
| ⚙️ 수집기 | [docs/collector.html](docs/collector.html) |
| 🔌 MCP 서버 | [docs/mcp.html](docs/mcp.html) |

> 쇼케이스 페이지에는 **인터랙티브 아키텍처**(노드 6계층), **원문정보 검색 흐름 시뮬레이터**(목록 조회 → 상세 파싱 → 공개 판정 → 3단계 다운로드 → 적재·MCP 질의), **다건 일괄 공개여부 판정**(5건 프리셋 + 직접 입력, 제9조 제1항 제1~8호 대조)과 **분포 요약 바**(완전공개·부분공개·비공개·보류 비율과 호별 비공개 사유 분포), **기관별 공개율 비교표**(생산기관별 완전공개·부분공개·비공개·보류 건수와 공개율 막대, 기관 필터·정렬), **기관별 공개율·비공개 사유 비교표 CSV(UTF-8 BOM, 합계 행 포함)**, **정보공개 검토의견서(.doc)·정보공개 청구서(.doc, 제10조)·정보공개 이의신청서(.doc, 제18조)·행정심판 청구서(.doc, 제19조·행정심판법 제27조·제28조)·정보공개 동향 기관별 비교 브리핑(.doc)·A4 1장 정보공개·불복 현황 요약 브리핑(.doc, 결재란 포함 · A4 1쪽 · KO/EN)·CSV 내보내기**(브라우저 안에서 생성, 외부 전송 0건), **원클릭 정보공개 청구·불복 통합 패키지(.zip — 00-안내.txt · 23열 판정 CSV · 청구서·이의신청서·행정심판 청구서 .doc 3종 · 법정 기한 .ics · 기관별 비교 브리핑 .doc, 무압축 store · 파일명 UTF-8 플래그 0x0800 · 외부 전송 0B · KO/EN 각각 영문 파일명)**, **청구 → 이의신청 → 행정심판 절차 흐름 띠**와 **KO/EN 전환**(`?lang=en` 딥링크), 청구서·이의신청서 공용 **기관 유형 빠른 프리셋**(중앙부처·교육청·지자체), 청구일·처분 통지일로 **청구 결정 10일·이의신청 30일·행정심판 90일·180일 D-day**를 나란히 계산하고 **법정 마감일을 캘린더(.ics, RFC 5545 · 알림 7일·1일 전)**로 내려받는 **처리기한 계산기**가 있습니다. 영문 보기는 헤더·히어로·섹션 골격과 함께 **핵심 통계·절차 흐름·CSV(영문 헤더)**를 번역하며, 원문 기록값(문서명·기관명)과 생성되는 `.doc` 본문은 한국어 그대로 둡니다.

---

## 실측 (2026-12-14) — 표본·조건·한계를 붙인 숫자

배포 쇼케이스를 실제 Chromium으로 열어 조작한 값입니다. 스크립트 `bench/showcase_bench.py`와 원자료 JSON을 함께 두었습니다.

| 항목 | 표본 · 조건 | 측정값 | Before → After | 한계 |
|---|---|---|---|---|
| 첫 화면 로드 | 3회 · 배포본 · 1440×900 | 중앙값 **121.7ms** (99~726ms) | 포털에서 한 건씩 열람 → 판정 화면 한 장 | 콜드 요청(726ms) 포함 — 편차 큼 |
| 프리셋 적용 → 판정 | 프리셋 5건 | 중앙값 **46.3ms** | 조문 8개 호 손대조 → 1클릭 | 규칙 자체의 정오는 이 표가 말하지 않음 |
| 통합 패키지(.zip) | 2회 · 브라우저 안 생성 | **30.8ms** · 44.8KB · 7파일 | 서식 6종 워드 작업 → 1클릭 | 무압축 store ZIP |
| A4 1장 브리핑(.doc) | 1회 | **32.5ms** · 6.3KB | 결재용 요약 손작업 → 1클릭 | 워드·한글 조판은 별도 확인 |
| 외부 전송 | 세션 전체 요청 기록 | 생성 중 **0B** | — | 페이지 로드 시 `hub-nav.js` 1건만 외부 수신 |
| 판정 재현 자료 | 프리셋 5건 | 판정·근거 호를 그대로 기록 | — | **모델 정확도(정밀도·재현율)는 주장하지 않음** — 규칙 기반 |

전체 표·프리셋별 판정값·측정 방법은 [docs/BENCHMARK.md](docs/BENCHMARK.md).

## 폐쇄망·망분리 운용

| 단계 | 어떻게 |
|---|---|
| 원본이 나가지 않는다 | 판정·서식·CSV·.ics 생성이 브라우저 안에서 끝남(외부 전송 0B). 수집 결과는 로컬 파일 또는 기관 Supabase에만 |
| 모델은 이 PC 안에 | 요약·분류가 필요할 때만 로컬 sLLM(Ollama · vLLM · 127.0.0.1) |
| 모델 선택표 | EXAONE 3.5 · Gemma 3 · HyperCLOVA X SEED · Qwen2.5 |
| 사람이 판단 | 규칙이 후보·근거 호를 내고, 확정은 정보공개 담당자·법무 |

반입 절차·프록시 구성·장애 대응은 [docs/OFFLINE_LOCAL_SLLM.md](docs/OFFLINE_LOCAL_SLLM.md).

## 무엇을 하는가

원문정보는 검색 화면에서 한 건씩 열람하도록 만들어져 있습니다. 이 시스템은 그 화면 뒤의 세 가지 표면을 따라가며 데이터를 남깁니다.

1. **목록 조회 API** — 검색 조건(키워드·기간·기관·공개구분)으로 페이지를 순회하며 문서 목록 수집
2. **상세 HTML** — 페이지 안의 `var result = {…}` JSON 블록에서 12개 메타데이터 필드와 첨부파일 목록 추출
3. **파일 3단계 API** — `wonmunFileRequest → wonmunFileFilter → wonmunFileDownload`를 거쳐 공개된 파일만 다운로드

수집 결과는 문서별 `metadata.md` + 원문 파일 + `collection_log.csv`로 남고, Supabase가 설정되어 있으면 `documents`·`files`·`collection_runs` 테이블에도 적재됩니다.

```
┌──────────────┐   ┌───────────────┐   ┌──────────────┐
│ open.go.kr   │──▶│   Collector   │──▶│  Supabase    │
│ 목록·상세·파일│   │ Python / Node │   │  (Postgres)  │
└──────────────┘   └───────────────┘   └──────┬───────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    │                         │                         │
              ┌─────▼─────┐            ┌──────▼──────┐          ┌───────▼──────┐
              │ MCP Server│            │ Next.js Web │          │ GitHub       │
              │ (stdio)   │            │ Dashboard   │          │ Actions(cron)│
              └───────────┘            └─────────────┘          └──────────────┘
```

---

## 프로젝트 구조

```
open-go-kr-archive/
├── collector/                 # 수집기
│   ├── open_go_kr_collector.py    # Python 정밀 수집기 (목록→상세→파일→로그/ZIP/재개)
│   ├── ci_exit_gate.py            # 수집기 종료코드 판정 (75=기관 망 차단 → 경고·통과)
│   ├── tests/                     # 재시도·기관 망 차단 판정 단위시험 (unittest)
│   ├── supabase_sync.py           # Supabase 동기화 (documents/files/collection_runs)
│   ├── browser_collect.mjs        # 브라우저 세션(CDP) 기반 목록 수집
│   ├── turbo_collect.mjs          # 고속 수집
│   ├── parallel_collect.mjs       # 워커 병렬 상세·파일 수집
│   ├── year_range_collect.mjs     # 연 단위 전수 수집 (상태 파일로 재개)
│   ├── detail_collect.mjs         # 파일 텍스트 추출 + AI 요약·분류
│   ├── file_parser.mjs            # PDF·HWP·HWPX·DOCX·XLSX 텍스트 추출
│   ├── local_db.mjs               # SQLite(WAL) 로컬 적재
│   ├── migrate_to_shards.mjs      # 100건 단위 샤드 폴더로 이동
│   └── status.mjs                 # 수집 진행 현황
├── mcp-server/                # MCP 서버 (TypeScript, stdio)
│   ├── src/index.ts
│   ├── src/tools/             # search · detail · collect · stats
│   ├── src/resources/         # recent · stats
│   └── test-mcp.mjs
├── web/                       # Next.js 대시보드 (App Router)
│   ├── app/                   # 대시보드 · 문서 목록/상세 · 통계 · API
│   ├── components/
│   └── lib/supabase/
├── supabase/migrations/       # 스키마 (001 초기, 002 파일 상세)
├── docs/                      # GitHub Pages 쇼케이스 + 문서
└── .github/workflows/         # collect.yml(6시간 수집) · deploy-prebuilt.yml(Vercel 배포)
```

---

## 빠른 시작

### 1. 수집기 (Supabase 없이 바로)

```bash
cd collector
pip install -r requirements.txt

# 최근 30일, 5건 수집 (메타데이터 + 파일)
python open_go_kr_collector.py -n 5

# 키워드 + 기관코드 + ZIP
python open_go_kr_collector.py -k "운영계획" --instt-cd 7010000 -n 50 --zip

# 메타데이터만
python open_go_kr_collector.py -n 200 --skip-files
```

결과: `./open_go_kr_docs/{순번}_{제목}/metadata.md`, `본문_*.pdf`, `collection_log.csv`

### 2. Supabase 적재

`supabase/migrations/001_initial_schema.sql`, `002_file_details.sql`을 실행한 뒤 환경변수를 넣으면 수집기가 같은 실행을 테이블에도 기록합니다.

```env
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_KEY=<service-role-key>
```

### 3. 웹 대시보드

```bash
cd web
npm install
npm run dev
```

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### 4. MCP 서버

```bash
cd mcp-server
npm install && npm run build
```

```json
{
  "mcpServers": {
    "open-go-kr": {
      "command": "node",
      "args": ["/절대경로/open-go-kr-archive/mcp-server/dist/index.js"],
      "env": {
        "SUPABASE_URL": "https://<project>.supabase.co",
        "SUPABASE_SERVICE_KEY": "<service-role-key>"
      }
    }
  }
}
```

---

## MCP 도구

| 도구 | 설명 |
|---|---|
| `search_documents` | 키워드·날짜·기관·공개구분으로 문서 검색 (총 건수 포함) |
| `get_document` | 원문등록번호로 문서 상세 + 첨부파일 조회 |
| `get_collection_stats` | 총 문서·파일 수, 기관별 상위 10, 최근 실행 이력 |
| `collect_documents` | 수집기 실행 트리거 (키워드·기간·건수) |

| 리소스 URI | 설명 |
|---|---|
| `documents://recent` | 최근 수집 문서 50건 |
| `documents://stats` | 수집 통계 요약 |

---

## 공개 여부 판정

파일 요청을 보내기 전에 아래 규칙으로 거릅니다(Python `can_download` / Node `canDownload` 동일).

| 조건 | 결과 |
|---|---|
| `urtxtYn = N` (국장급 이상 전용) | 보류 |
| `oppSeCd = 3` (비공개) | 보류 |
| `oppSeCd = 5` 이고 열람제한일 > 오늘 | 보류 |
| `oppSeCd = 1` (공개) | 수집 |
| `oppSeCd = 2` 이고 `fileOppYn = Y` | 수집 |
| 그 외 | 보류 |

보류 건은 파일 요청 없이 `collection_log.csv`의 `비고`에 사유를 남깁니다.

---

## 데이터 모델

| 테이블 | 설명 |
|---|---|
| `documents` | 원문등록번호(unique)·제목·문서번호·기관·부서·담당자·생산일자·보존기간·단위업무·공개구분·분류체계·수집시각 |
| `files` | 문서별 본문/첨부 파일 — 파일 ID·이름·구분·크기·공개 여부·수신 여부·확장자·압축 내역 |
| `collection_runs` | 실행 이력 — 검색 조건·기간·발견 건수·수집 건수·시작/종료 시각·상태 |

읽기는 공개 정책(SELECT)만 열려 있고, 쓰기는 서비스 키를 가진 수집기·워크플로만 가능합니다.

---

## 배포

### Vercel (웹 대시보드)

- `https://open-go-kr-archive.vercel.app`
- 빌드 CPU 과금을 피하기 위해 **GitHub Actions에서 `vercel build` → `vercel deploy --prebuilt`**로만 배포합니다(`.github/workflows/deploy-prebuilt.yml`).
- 필요한 Repository secret: `VERCEL_TOKEN` (프로젝트 범위 토큰)

### GitHub Actions (자동 수집)

- `.github/workflows/collect.yml` — 6시간마다 최근 7일 구간 수집, 수동 실행(`workflow_dispatch`) 지원
- **기관 망 차단 완충** — collector 는 연결 타임아웃이 재시도 한도를 넘어 반복되면 **종료코드 75**로 끝나고(`collector/ci_exit_gate.py`), 워크플로는 `::warning::` 주석과 실행 요약(`GITHUB_STEP_SUMMARY`)만 남기고 통과 처리합니다. 그 외 0 이 아닌 코드(실제 오류)는 그대로 실패합니다.
- 필요한 Repository secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`

### GitHub Pages (문서·쇼케이스)

- `main` 브랜치 `/docs` 디렉터리를 그대로 게시합니다(빌드 없음).
- <https://changgi.github.io/open-go-kr-archive/>

---

## 🔗 다른 기록관리 도구로 이어서 분석 (?q=)

검색창에 넣은 말을 그대로 3도구에 넘깁니다. 주소에 `?q=<검색어>` 를 붙이면 이 사이트도 검색어를 자동 적용하고,
결과 아래 **「이어서 분석」** 줄에서 같은 검색어로 다음 도구를 한 번에 엽니다.

| 도구 | 여는 주소 |
|---|---|
| ⚖️ 법령·조문 챗봇 | `https://archives-law-chatbot.onrender.com/?q=<검색어>` |
| ⏱️ 보존기간 판정 | `https://archive-bm-tools-web.archives.ai.kr/promo/?q=<검색어>` |
| 🏛️ NARA 사례 검색 | `https://nara-ai-project.archives.ai.kr/?q=<검색어>` |

검색어는 화면에 `textContent` 로만 쓰고 링크는 `encodeURIComponent` 로 만듭니다(HTML·스크립트 주입 차단, 120자 제한).
모든 페이지 오른쪽 아래에는 제품군 공통 내비게이션(`hub/hub-nav.js`, G1)이 붙습니다.

### 대시보드(Vercel `web/`) 결과 카드

`web/components/DocumentCard.tsx` 도 같은 계약을 씁니다 — 문서 카드 아래 **「이어서 분석」** 줄에서
**기록물명(제목)** 을 `?q=` 로 넘겨 3도구를 엽니다(제목이 없으면 단위과제 → 기관명 순).

- `web/lib/handoff.ts` — `HANDOFF_TOOLS`·`normalizeHandoffQuery`(제어문자 제거·공백 정리·120자)·`handoffHref`
- 카드 전체를 `<Link>` 로 감싸지 않습니다(안쪽 「이어서 분석」 링크와 앵커가 겹침) → `<article>` + 제목 링크
- 링크는 `target="_blank" rel="noopener noreferrer"`, 터치 타겟 44px

## 수집 원칙

- **요청 간 딜레이 1초 이상** — 기본값 1.0초, 병렬 실행에서도 워커별 지연
- **공개 문서만** — 비공개·열람제한·국장급 전용은 요청하지 않고 기록만
- **실패는 격리** — 연결 계열 오류(ConnectTimeout·Timeout·ConnectionError)는 6회까지 지터 ±20% 지수 백오프(5·15·45·90·120초)로 재시도하고, HTTP 상태 오류 등은 3회(2·4초) 뒤 해당 항목만 건너뜀
- **기관 망 차단은 알림 완충** — 연결 계열 오류가 요청당 6회 한도를 넘어 반복되면(문서 2건 연속) 종료코드 75로 멈추고, 워크플로는 건너뜀을 경고·요약으로 남김
- **재개 가능** — 처리된 폴더·행은 건너뛰고 이어서 수집
- **이용조건 준수** — 수집물 재사용 시 공공데이터 이용조건(KOGL)과 출처 표기

---

## 문서

- [docs/architecture.html](docs/architecture.html) — 6계층 구조, 데이터 흐름, 저장 전략, 배포 토폴로지
- [docs/collector.html](docs/collector.html) — API 명세, 판정 매트릭스, 실행기별 옵션, 트러블슈팅
- [docs/mcp.html](docs/mcp.html) — 도구·리소스 명세, 연결 방법, 보안
- [docs/index.html](docs/index.html) — 쇼케이스(인터랙티브 아키텍처 · 검색 흐름 시뮬레이터 · 다건 일괄 판정 · 기관별 공개율 비교 · 기관별 비교표 CSV · 검토의견서·청구서·이의신청서·행정심판 청구서·기관별 비교 브리핑·A4 1장 요약 브리핑(결재란) .doc · 원클릭 통합 패키지 .zip · 10/30/90/180일 D-day · .ics 캘린더 · KO/EN)
- [docs/PRODUCT.md](docs/PRODUCT.md) — 제품 원칙(문제 · 사용자 · 비목표 · 성공 지표)
- [DESIGN.md](DESIGN.md) — 색 · 글꼴 · 간격 · 컴포넌트 · 접근성 토큰
- [docs/SECURITY.md](docs/SECURITY.md) — 위협 모델(자산 · 행위자 · 신뢰 경계 · STRIDE · 비밀 관리 · 취약점 신고)
- [docs/WEEKLY_MAINTENANCE.md](docs/WEEKLY_MAINTENANCE.md) — 주간 유지보수 체크리스트
- [.claude/skills/verify/SKILL.md](.claude/skills/verify/SKILL.md) · [verify.recipe.json](.claude/skills/verify/verify.recipe.json) — 실제로 실행해 확인하는 verify 레시피

## 🚦 게이트 (자기시험 · 문서 수치)

```bash
npm --prefix mcp-server ci                  # mcp-server 의존성 (tsx·typescript·SDK) — 보안 회귀 시험에 필요
npm --prefix mcp-server test                # tsx --test — 보안 회귀 시험 5개 (mcp-server/tests/security.test.ts)
pip install -r collector/requirements.txt  # 수집기 단위시험 의존성 (requests)
python3 -m unittest discover -s collector/tests   # 수집기 재시도·기관 망 차단 판정 단위시험 24개
python3 scripts/gate_selftest.py            # 게이트 자기시험 — 결함을 넣어 실제로 멈추는지(7케이스)
python3 scripts/verify_doc_sync.py --gate   # 문서–코드 수치 동기화 — 지난 값이 현재 주장으로 남으면 실패
```

`scripts/gate_selftest.json` 이 `npm --prefix mcp-server test`(보안 회귀 시험 5개)와 `python3 -m unittest discover -s collector/tests`(수집기 단위시험 24개)를 결함 주입 대상으로 삼는다(collect 인자 가드 제거 · PostgREST 필터 주입 정리 해제 · 감사 로그 비밀값 가리기 해제 · 기관 망 차단 75 판정 제거 · 연결 계열 오류 분류 제거).
게이트 자기시험 케이스 7개 · 문서 수치는 `scripts/doc_sync_facts.json`(MCP 도구 4개 · 리소스 2개 · 보안 회귀 시험 5개 · 수집기 단위시험 24개 · 게이트 자기시험 케이스 7개)을 저장소 실물과 대조한다.

저장소 표준(에이전틱 저장소 표준)은 `python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .`(게이트 RS-1~RS-10, 100점)와 `run --project .`(빌드 → 실행 → health → 확인 → 수치 목표)으로 잰다. 레시피와 원칙 문서는 `docs/PRODUCT.md` · `DESIGN.md` · `docs/SECURITY.md` · `.claude/skills/verify/verify.recipe.json` · `docs/WEEKLY_MAINTENANCE.md` · `AGENTS.md`에 있고, `AGENTS.md`가 에이전트의 진입점이다.

## 라이선스·출처

수집 대상은 정보공개포털에 공개된 원문정보이며, 이 저장소의 코드는 자유롭게 참고·재사용할 수 있습니다. 수집물을 재배포할 때는 원문의 공공데이터 이용조건과 출처를 함께 표기하세요.
