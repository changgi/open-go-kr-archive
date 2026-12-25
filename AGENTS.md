# 에이전트 공통 규칙

## 이 저장소의 구성

- `collector/` — Python·Node 수집기, 단위시험(`collector/tests/`). 수집 대상은 정보공개포털의 **공개된** 원문정보뿐이다.
- `mcp-server/` — MCP 서버(TypeScript, stdio). 도구 4개·리소스 2개, 감사 로그·입력 검증은 `tests/security.test.ts`로 고정.
- `web/` — Next.js 대시보드(App Router). Tailwind 토큰은 `web/tailwind.config.ts`와 `DESIGN.md`를 따른다.
- `docs/` — GitHub Pages 쇼케이스(정적 HTML)와 원칙 문서.
- `scripts/` — 저장소 게이트(`gate_selftest.py` · `verify_doc_sync.py`).

변경을 끝냈다고 말하기 전에 `.claude/skills/verify/SKILL.md`의 **verify** 절차를 실제로 실행한다.
저장소 게이트 명령은 `README.md`의 「🚦 게이트」 절에 있다. 커밋 전 `git diff --cached`에 `.env`·키·개인정보가 없는지 확인한다.

<!-- agentic-repo-standard:start -->
## 원칙 문서와 verify (먼저 읽을 것)

판단이 갈리면 아래 문서가 기준이다. 새 기능 · 버그 수정 전에 읽는다.

- `docs/PRODUCT.md` — 무엇을 왜 만드는가, 하지 않는 것, 성공 지표
- `DESIGN.md` — 색 · 글꼴 · 간격 · 컴포넌트 · 접근성 규칙 (`design-md` 스킬)
- `docs/SECURITY.md` — 자산 · 행위자 · 신뢰 경계 · 위협(STRIDE) · 비밀 관리
- `.claude/skills/verify/SKILL.md` — 끝내기 전에 `verify.recipe.json` 대로 **실제로 실행**해 확인한다. 건너뜀은 통과가 아니다.
<!-- agentic-repo-standard:end -->
