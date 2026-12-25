# open-go-kr-archive — 위협 모델 (SECURITY.md)

> 위험을 재는 기준. 기능을 더하거나 입력을 받는 곳을 바꿀 때 **신뢰 경계**를 먼저 본다. 상세 감사는 `agent-guardrail-gate` 스킬을 쓴다.
> 최종 갱신: 2026-12-25

## 범위 한 줄

수집 대상은 정보공개포털에 **이미 공개된** 사전정보공표 원문정보다. 비공개·열람제한·국장급 전용 문서는 파일 요청 전에 거른다(`can_download()` / `canDownload`, 정보공개법 제9조 제1항 제1~8호 대조). 이 문서는 공개 데이터가 아니라 그 데이터를 옮기고 보여 주는 **코드·키·파이프라인**을 지킨다.

## 자산 (Assets)

| 자산 | 있는 곳 | 왜 지켜야 하나 |
|---|---|---|
| Supabase `service_role` 키 (`SUPABASE_SERVICE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) | GitHub Actions secret · Vercel 환경변수 · 로컬 `.env` | RLS를 우회해 `documents`·`files`·`collection_runs`에 쓰기·삭제가 가능 |
| `VERCEL_TOKEN` | GitHub Repository secret | 프로덕션 배포 권한 |
| `CRON_SECRET` | Vercel 환경변수 | `/api/collect` 호출 인증 |
| `ANTHROPIC_API_KEY` (선택, `collector/detail_collect.mjs` 요약·분류) | 로컬 `.env` | 과금·쿼터 |
| 수집·판정 데이터 | Supabase 테이블, 로컬 `collection_log.csv`·파일, `collection_runs` 이력 | 무결성·감사 추적 |
| MCP 감사 로그 | `stderr` JSONL · `OPEN_GOKR_AUDIT_LOG`(0600) | 도구 호출 추적, 인자에 비밀값이 섞이면 안 됨 |
| 공개 전제 anon 키 (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) | `web/` 브라우저 번들·문서 | 비밀은 아니지만(RLS SELECT 전용) 쓰기 권한이 생기면 안 됨 |

## 행위자 (Actors)

- **공개 대시보드 방문자(비인증)** — `https://open-go-kr-archive.vercel.app`의 `/`·`/documents`·`/stats`·`/documents/[id]`·`/api/*`를 호출한다.
- **MCP 클라이언트** — 같은 PC의 Claude Code·Desktop. stdio로만 붙고 포트를 열지 않는다. 도구 4개(`search_documents`·`get_document`·`collect_documents`·`get_collection_stats`)와 리소스 2개를 부른다.
- **GitHub Actions** — `collect.yml`(6시간 크론)·`deploy-prebuilt.yml`(main push)·`mcp-test.yml`(시험). 저장소 secret을 환경변수로만 받는다.
- **open.go.kr** — 외부 원천. 문서 HTML·메타데이터·파일명·첨부파일은 **신뢰하지 않는 입력**이다.
- **공격자** — 검색어·URL·파일 ID에 조작 값을 넣는 외부 요청자, 또는 프롬프트로 MCP 도구 인자를 오염시키려는 상대.
- **잘못 움직이는 AI 에이전트** — `collect_documents`를 잘못된 인자로 호출하거나, 수집 결과 문장을 지시로 오해하는 경우.

## 신뢰 경계 (Trust boundaries)

| 경계 | 들어오는 입력 | 지금의 방어 |
|---|---|---|
| ① 브라우저 → 대시보드 쿼리 | `q`·`opp`·`page`·`lang` 쿼리 파라미터 → `documents/page.tsx`의 PostgREST `.or()` 필터 | MCP `search`는 `sanitizeOrTerm`으로 `,()*."'\\` 제거·`%_` 이스케이프(`mcp-server/src/lib/query.ts`). **웹 `documents/page.tsx`의 `q` 보간은 아직 잔여 위험** — 아래 「알려진 잔여 위험」 |
| ② MCP 도구 인자 → 수집기 CLI | `collect_documents`의 keyword·maxCount·startDate·endDate | `buildCollectArgs`(`mcp-server/src/tools/collect.ts`): `-` 시작 금지, 제어문자 금지, keyword ≤ 100자, maxCount 1..500 clamp, 날짜 `YYYY-MM-DD`, `execFile` 인자 배열 + `shell: false`(CWE-78 차단). 회귀 시험 `tests/security.test.ts` |
| ③ 외부 문서 → 수집기 | open.go.kr HTML의 `var result` JSON, 파일명, 첨부파일 | `can_download` 규칙으로 비공개·열람제한·국장급 전용 제외, 요청 간 1초 이상 딜레이, 연결 오류 6회 지터 백오프, HTTP 오류 3회 후 건너뜀, 기관 망 차단은 종료코드 75로 멈춤 |
| ④ Supabase 접근 | anon 키(브라우저·공개) vs service 키(서버·수집기·MCP) | RLS 활성(`001_initial_schema.sql`): `documents`·`files`·`collection_runs`는 SELECT 공개 정책만, INSERT/UPDATE/DELETE 정책 없음 → 쓰기는 service 키만. service 키는 `NEXT_PUBLIC_*`에 절대 넣지 않는다 |
| ⑤ HTTP API | `POST /api/collect`, `GET /api/debug`, `GET /api/download/[fileId]` | `/api/collect`: `CRON_SECRET`이 있으면 `Authorization: Bearer …` 불일치 시 401(**미설정이면 인증 없이 통과** — 프로덕션에서 반드시 설정). `/api/debug`: env **존재 여부**와 질의 소요시간만 반환(문서 본문 없음). `/api/download/[fileId]`: DB에 저장된 공개 문서 파일만 반환 |
| ⑥ 쇼케이스(`docs/`) | `?q=` 검색어 → 「이어서 분석」 외부 링크 | `textContent`로만 쓰고 링크는 `encodeURIComponent`·120자 제한(HTML·스크립트 주입 차단). 페이지 로드 시 외부 요청은 `hub/hub-nav.js` 1건뿐 |
| ⑦ CI·배포 | PR·push 코드, `.env` | `mcp-test.yml`(tsc·보안 시험·수집기 시험·게이트 자기시험·문서 수치), `gitleaks`(`.gitleaks.toml` — role=anon JWT만 허용), 빌드는 Actions에서 `vercel build --prebuilt` |

## 위협 (STRIDE)

| 유형 | 시나리오 | 현재 상태 · 대응 |
|---|---|---|
| **S** Spoofing | `CRON_SECRET` 미설정 상태에서 누구나 `/api/collect`로 `collection_runs`에 row를 만들거나, 유출된 service 키로 데이터를 조작 | 프로덕션 env에 `CRON_SECRET`·service 키 저장. `/api/collect`는 수집을 직접 돌리지 않고 실행 레코드만 만든다(실제 수집은 Actions·CLI) |
| **T** Tampering — 명령 주입 | `collect_documents`의 keyword에 `" ; touch /tmp/x` 를 넣어 셸 명령 실행 (CWE-78) | **2026-12-18 수정**: 셸 문자열 제거, `execFile` 인자 배열 + `-` 시작·제어문자 금지. `tests/security.test.ts` 5개 중 1개로 고정, `gate_selftest.py`가 가드를 지우면 빨간불 확인 |
| **T** Tampering — 필터 주입 | 검색어에 `a,proc_instt_nm.neq.x` 를 넣어 PostgREST `.or()` 조건을 덧붙임 | MCP `sanitizeOrTerm` 적용·회귀 시험 고정. 웹 `documents` 페이지는 잔여(아래) |
| **R** Repudiation | 어떤 도구가 어떤 인자로 불렸는지 추적 불가, 또는 감사 로그에 비밀값이 남음 | `lib/audit.ts` `audited()`가 모든 MCP 도구 호출을 stderr JSONL(+`OPEN_GOKR_AUDIT_LOG`, 0600)에 남기고 `apiKey`·`token`·`secret`·`password` 키는 `[redacted]`, 문자열은 120자에서 자름 |
| **I** Information disclosure | anon 키가 비밀이라고 착각해 쓰기 권한을 열어 둠 / `/api/debug`가 env 값을 노출 / 로그에 키 | anon 키는 공개 전제(RLS SELECT만). `/api/debug`는 존재 여부(`hasUrl` 등)만. `.env.example`은 빈 값·자리표시자, `.env*`는 `.gitignore`. `gitleaks`가 키 패턴을 스캔 |
| **D** Denial of service | 대시보드가 49만 행 규모에서 `count(*)` exact로 statement timeout → 첫 화면이 0으로 보임 | 2026-12-12 조치: 최근 목록은 `limit`, 총계는 `planned` 추정, 오늘 수집은 `collected_at` 범위 head count. 수집기는 요청 1초 딜레이·재시도 상한으로 원천 서버를 두드리지 않음 |
| **E** Elevation of privilege | 브라우저에 service 키가 섞여 나가 RLS 우회 | 서버 컴포넌트(`createServerSupabase`)에서만 `SUPABASE_SERVICE_ROLE_KEY`를 읽고, 클라이언트는 anon 키(`createBrowserSupabase`)만 사용. `NEXT_PUBLIC_` 접두사는 공개 값만 |
| **공급망** | 의존성 lockfile 불일치·악성 패키지, 커밋에 키 혼입 | `npm ci`(lockfile 고정), `gitleaks`, `agentic-repo-standard` RS-10(비밀·개인정보 0) |

### 알려진 잔여 위험 (다음 보완 대상)

1. **웹 `documents` 페이지의 검색어 보간** — `web/app/documents/page.tsx`가 `q`를 `.or(\`info_sj.ilike.%${keyword}%…\`)`에 그대로 넣는다. PostgREST 필터 주입이 이론적으로 가능하다(읽기 RLS 범위 안). MCP의 `sanitizeOrTerm`과 같은 정리를 적용하는 것이 다음 보완이다.
2. **`/api/download/[fileId]`** — 인증 없이 DB의 `file_data`를 반환한다. 공개 문서 파일만 저장한다는 전제에 기댄다. 비공개 파일이 섞이지 않도록 수집 단계의 `can_download`가 유일한 관문이다.
3. **보안 헤더** — `next.config.js`에 CSP·X-Content-Type-Options 등 헤더 설정이 없다.
4. **`/api/debug`** — 프로덕션에서도 열려 있다. 정보는 적지만, 배포 후 접근을 막거나 토큰을 붙이는 것이 좋다.

## 비밀 관리 (Secrets)

- 비밀은 **`.env` · `.env.local` · GitHub Repository secrets · Vercel Environment Variables**에만 둔다. 저장소에는 `.env.example`의 빈 값·자리표시자만 둔다(`.gitignore`가 `.env*` 제외).
- **하지 않는 것**: service 키를 `NEXT_PUBLIC_*`로 노출, 키를 코드·테스트·문서·이슈·채팅에 붙이기, 감사 로그에 인자 원문 남기기, `.claude/settings.local.json` 같은 로컬 설정에 토큰 저장.
- 커밋 전 확인: `gitleaks detect`(설정 `.gitleaks.toml` — role이 `anon`인 JWT만 허용), `agentic-repo-standard` lint RS-10.
- 키가 섞이면 **재발급**이 먼저다(이력에서 지우는 것만으로는 부족).

## 취약점 신고 (Reporting)

- GitHub 저장소 **Security → Report a vulnerability**(비공개 보안 권고)로 제보한다. 공개 이슈에 재현 코드·키·개인정보를 올리지 않는다.
- 접수 후 **72시간 내 확인**, **7일 내 1차 답변**을 목표로 한다. 수정이 끝나면 `mcp-server/tests/security.test.ts` 또는 `collector/tests/`에 회귀 시험을 추가하고 `scripts/gate_selftest.py`에 결함 주입 케이스를 더한다.
