---
name: verify
description: "open-go-kr-archive 변경이 실제로 동작하는지 E2E로 확인한다. 빌드(web Next.js · mcp-server) → 서버 실행 → 페이지 응답 → 저장소 게이트(보안 시험·수집기 단위시험·자기시험·문서 동기화) → 수치 목표 비교. 테스트·타입 검사만으로 통과라고 말하지 않는다."
---

# verify — 실제로 돌려서 확인한다

변경을 끝냈다고 말하기 전에 이 스킬을 쓴다. 절차와 수치는 같은 폴더의 `verify.recipe.json` 에 있다.

## 규칙

1. 레시피의 `build` → `launch` → `checks` 순서대로 **실제로 실행**한다. 단위 테스트 · 타입 검사만으로 대신하지 않는다.
2. 한 번에 돌리려면: `python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py run --project . --out <작업 밖 폴더>`
3. **건너뜀(skip)은 통과가 아니다.** 서버가 안 떴거나 확인을 못 했으면 FAIL 로 보고한다.
4. `budgets` 의 숫자 목표(`ready_ms` ≤ 5000ms)를 넘으면 FAIL 이다. `ci_p90_minutes` 처럼 이 스킬이 직접 못 재는 목표는 «못 쟀다» 고 적고 통과로 세지 않는다(대신 GitHub Actions 실행 이력으로 확인한다).
5. 실패하면 고치고 `checks` 를 다시 돌린다. 결과는 `verify-report.json` 에 남는다.

## 이 저장소에서 `run` 이 하는 일

- **build** — `web` 의존성 설치(`npm --prefix web ci`) → Next.js 프로덕션 빌드(`npm --prefix web run build`) → `mcp-server` 의존성 설치(`npm --prefix mcp-server ci`) → `tsc` 빌드 → 수집기 시험 의존성(`python3 -m pip install -r collector/requirements.txt`).
- **launch** — Supabase 환경변수 없이도 대시보드가 뜨도록 자리표시 anon 값(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=verify-anon-key`)을 붙여 `npm --prefix web run start -- -p 3000`. health_url 은 `http://127.0.0.1:3000/`.
  - 실제 비밀은 쓰지 않는다. Supabase 질의는 실패하지만 페이지는 빈 상태·오류 상태로 200 을 돌려준다.
  - 운영 환경처럼 Supabase 가 붙는지 확인하려면 `.env.local`(저장소 밖)에 실제 값을 두고 따로 `npm --prefix web run dev` 로 확인한다.
- **checks** — `/`·`/documents`·`/stats` HTTP 200, `/api/debug`의 `"ok":true`, `npm --prefix mcp-server test`(보안 회귀 시험 `# pass 5`), `npm --prefix mcp-server run typecheck`, `python3 -m unittest discover -s collector/tests`(24개), `python3 scripts/gate_selftest.py`(7케이스 `통과 7`), `python3 scripts/verify_doc_sync.py --gate`(`판정: 통과`).
- **환경** — `node`·`npm`·`python3`·`curl` 이 PATH 에 있어야 한다. 서버 정리는 POSIX(`killpg`)에서만 동작한다.
- 산출물(`verify-report.json`·`.md`)은 `--out` 으로 저장소 밖이나 `.verify/`(gitignore)에 쓴다. 저장소에 커밋하지 않는다.

## 수치 목표

`budgets` 는 레시피를 고칠 때만 바꾼다. 바꾸면 이유를 한 줄 적는다.

| 목표 | 한도 | 근거 |
|---|---|---|
| `ready_ms` | 5000 | `next start` 프로세스 기동 → 첫 HTTP 200까지 (2026-12-25 실측 약 1.9초, 여유 2.5배) |
| `ci_p90_minutes` | 2 | `.github/workflows/mcp-test.yml` 최근 성공 실행 23~50초 (직접 재지 않음 — Actions 이력으로 확인) |
