# open-go-kr-archive — 디자인 규칙 (DESIGN.md)

> 화면의 색·글꼴·간격·컴포넌트를 이 문서의 토큰으로 정한다. 대시보드(`web/`)는 Tailwind CSS, 쇼케이스(`docs/`)는 `docs/doc.css`의 CSS 변수를 쓴다.
> 최종 갱신: 2026-12-25

## 색 (Color)

### 대시보드 `web/` — Tailwind `primary` 토큰 (`web/tailwind.config.ts`)

| 이름 | 값 | 쓰임 |
|---|---|---|
| `primary-600` | `#1a56db` | 헤더 배경·주 버튼·초점 윤곽선 (`themeColor`도 같은 값) |
| `primary-500` | `#3b82f6` | 입력창 `focus:ring` |
| `primary-700` | `#1d4ed8` | 버튼 hover |
| `primary-50` / `100` / `200` | `#eff6ff` / `#dbeafe` / `#bfdbfe` | 옅은 강조·hover 글자 |
| `primary-300` / `400` / `800` / `900` | `#93c5fd` / `#60a5fa` / `#1e40af` / `#1e3a8a` | 차트·보조 강조 |

- 배경 `gray-50`, 카드 표면 `white` + `border-gray-200`, 본문 `gray-900`, 보조 글자 `gray-500`·`gray-600`, 메타 `gray-400`(장식 라벨만).
- 공개구분 배지: 공개(`opp_se_cd=1`) `green-100`/`green-800`, 부분공개(`2`) `yellow-100`/`yellow-800`, 그 외 `red-100`/`red-800`. 문서 유형 배지: 내부결재 `gray-100`/`gray-700`, 그 외 `blue-50`/`blue-700`.
- 푸터는 `slate-900` 배경 · `slate-300` 글자.

### 쇼케이스 `docs/` — `docs/doc.css` `:root` 변수

| 변수 | 값 | 쓰임 |
|---|---|---|
| `--paper` / `--surf` / `--surf-2` | `#f7f3ea` / `#fbf7ef` / `#f0e9d8` | 페이지 바탕 · 카드/표 머리 · 코드 배경 |
| `--ink` / `--ink-2` / `--body` / `--muted` | `#14110f` / `#2a241d` / `#2f2921` / `#5d5548` | 제목 · 부제 · 본문 · 보조 글자 |
| `--gold` / `--gold-l` | `#7a5c20` / `#e6bd72` | 링크·강조 · 히어로 테두리 |
| `--teal` / `--amber` / `--red` | `#3f6555` / `#8a5a12` / `#a8372a` | 범주 표시 · 주의(`.warn`) · 오류 |
| `--line` | `rgba(20,17,15,.15)` | 1px 구분선 |

히어로는 `--ink` 배경 + `#e8e0d0` 글자. 새 색은 이 변수에 추가하고 하드코딩하지 않는다.

## 글꼴 (Font)

- **대시보드**: `"Noto Sans KR"`(Google Fonts, 300~700) → `-apple-system, BlinkMacSystemFont, sans-serif` (`web/app/globals.css`).
- **쇼케이스**: 본문 `--sans` `'Pretendard Variable', Pretendard, …, 'Noto Sans KR', sans-serif`, 제목 `--serif` `'Noto Serif KR'`, 코드·표 머리·라벨 `--mono` (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`). 폰트 파일은 `docs/fonts/`에 함께 있음(외부 로드 실패 시 시스템 한글 폰트로 대체).
- **크기 단계**
  - 대시보드: 문서 카드 제목·요약 본문 `15px`(`text-[15px]`) — 본문 가독 기준. 페이지 제목 `text-2xl`(24px), 메타 `text-xs`(12px), 배지·키워드 `11~12px`, 푸터 본문 `text-base`(16px).
  - 쇼케이스: 본문 `15.5px / line-height 1.78`, 리드 `16px`, `.hero h1` `clamp(25px, 3.2vw, 38px)`, `article h2` `22px`, `h3` `15px`, 표 `13px`, 표 머리 `10.5px` 대문자 고정폭.
- 굵기는 제목 600~700, 본문 400, 강조 600. 자간은 제목 `-0.02em`, 본문 `-0.011em` 부근.

## 간격 (Spacing)

- **4px 배수** Tailwind 스케일만 쓴다: `px-4`(16px) · `py-8`(32px) · `space-y-6`(24px) · `gap-3`(12px) · `p-4`(16px).
- 대시보드 컨테이너: `max-w-7xl`(1280px) + `px-4 sm:px-6 lg:px-8`. 헤더 높이 `h-16`(64px).
- 쇼케이스: 본문 폭 `1120px` · 좌우 패딩 `28px` · 좌측 목차 `210px` + `44px` 간격(900px 이하 단일 열, 760px 이하 패딩 `16px`).
- **터치 타겟은 최소 44×44px** — 링크·내비게이션·「이어서 분석」 링크에 `min-h-[44px] min-w-[44px]`(대시보드)을 붙인다.
- 390px 폭에서 가로 스크롤이 생기지 않는다. 넓은 표는 `.tblwrap` 안에서만 가로 스크롤한다.

## 컴포넌트 (Component)

| 컴포넌트 | 파일 | 규칙 |
|---|---|---|
| Header | `web/components/Header.tsx` | `bg-primary-600 text-white shadow-md`, 64px 높이, 링크 3개(대시보드·문서 목록·통계) |
| DocumentCard | `web/components/DocumentCard.tsx` | `<article>` 카드(`rounded-lg`·`border-gray-200`·`p-4`·hover `shadow-md`). 카드 전체를 링크로 감싸지 않고 제목(`h3` 안 `<Link>`)만 상세 링크. 공개구분 배지·메타 한 줄·요약 2줄(`line-clamp-2`)·키워드 3개·「이어서 분석」 링크 줄(`target="_blank" rel="noopener noreferrer"`) |
| SearchBar | `web/components/SearchBar.tsx` | `<form>` + 입력(`rounded-lg border-gray-300`) + `bg-primary-600` 버튼. 제출 시 `/documents?q=…&page=1` |
| Pagination | `web/components/Pagination.tsx` | 페이지 이동 링크 |
| StatsChart | `web/components/StatsChart.tsx` | Recharts 막대·원·선 차트 |
| 상태 표시 | `web/app/**` | 빈 목록은 Empty State 문구, 로딩은 `Suspense` + `animate-pulse` 스켈레톤 |
| 쇼케이스 | `docs/doc.css` | `.top`(sticky 상단바) · `.hero` · `.card` · `.note`/`.warn` · `.tblwrap` · `.flow-row` · `pre`(어두운 배경 `#14110f` / 글자 `#e8e0d0`) |

## 접근성 (Accessibility)

- **대비 4.5:1 이상** — 본문·메타는 `gray-500` 이상, 흰 배경 위 `gray-400`은 장식 라벨에만. 쇼케이스 `--muted`(#5d5548)는 `--paper`(#f7f3ea) 위에서 6:1 이상.
- **초점 표시**: 전역 `:focus-visible { outline: 2px solid #1a56db; outline-offset: 2px }`(`web/app/globals.css`), 컴포넌트에 `focus-visible:ring-2 focus-visible:ring-primary-500` 병행. 초점 윤곽선을 지우지 않는다.
- **터치 타겟 44×44px** 이상(대시보드 링크·버튼).
- **동작 줄이기**: `@media (prefers-reduced-motion: reduce)`에서 애니메이션·전환을 끈다(대시보드·쇼케이스 공통).
- **스크린리더**: 장식 아이콘 `aria-hidden="true"`(예: DocumentCard 도구 아이콘), 쇼케이스는 `aria-label`·`aria-live`·`aria-pressed`·`aria-expanded`·`aria-labelledby`와 건너뛰기 링크를 쓴다. KO/EN 전환은 `?lang=en` 딥링크와 `data-en-aria`로 접근성 이름도 함께 바꾼다.
- 표에는 `<th>`를 쓰고, 이미지에는 대체 텍스트를 붙인다.
