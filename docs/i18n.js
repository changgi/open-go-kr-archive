/*!
 * KO/EN dictionary overlay for a page that already owns its language state (a data-en engine).
 * Loaded by the host page; exposes window.__LS_HOST = {apply, restore} and keeps the originals
 * so the host's own KO switch can put Korean back.
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 */
(function () {
  'use strict';

  var DICT = {
"(서명 또는 인)": "(signature or seal)",
"(직접 기재)": "(enter manually)",
")·HWPX·DOCX·XLSX에서 추출합니다.": "), HWPX, DOCX and XLSX.",
". ZIP·resume·Supabase 동기화 옵션.": ". Options for a ZIP archive, resume and Supabase sync.",
"1 · 공개": "1 · Open",
"1. 청구인": "1. Requester",
"1건": "1 item",
"1부": "1 copy",
"2 · 부분공개": "2 · Partial",
"2026년 공공": "2026 public",
"2026년 하반기 공공도서관 운영실태 감사 결과 보고": "2026 H2 audit of public library operations",
"2026년도 정보공개 운영계획(안)": "2026 information-disclosure plan (draft)",
"3 · 비공개": "3 · Withheld",
"3(비공개)·5(열람제한)·": "Items marked 3 (withheld) or 5 (access-limited)",
"3단계 수집 가능": "three-stage collection possible",
"3단계 전송": "3-stage transfer",
"3단계 파일 다운로드": "Three-stage file download",
"3단계 파일 수집": "Three-stage file collection",
"3회 · 지수 백오프": "3 · exponential backoff",
"5 · 열람제한": "5 · Access-limited",
"5. 붙임": "5. Attachments",
"6시간 수집 · prebuilt 배포": "6-hour collection · prebuilt deploy",
"6시간마다 자동 수집": "Automatic collection every six hours",
"A4 미리보기": "A4 preview",
"A4 용지 @page 설정": "A4 @page setup",
"Built by 송창기 (National Archives, records-management education centre)": "Built by Changgi Song (National Archives of Korea, records-management education centre)",
"CDP 세션 · 워커 병렬": "CDP session · worker parallelism",
"Claude Desktop 연결 설정": "Claude Desktop connection",
"Claude Desktop의": "In Claude Desktop, register the server path and",
"GitHub Actions가": "GitHub Actions builds the output as",
"GitHub Actions가 최근 7일 구간을 주기적으로 수집하고, 웹 대시보드는 Supabase를 그대로 읽습니다.": "GitHub Actions collects the last seven days on a schedule, and the web dashboard reads Supabase directly.",
"HTTP 오류는 3회 지수 백오프(2·4·8초) 후 해당 항목만 건너뜁니다. 실행 전체를 멈추지 않고": "An HTTP error is retried three times with exponential backoff (2, 4, 8 s), then only that item is skipped. The run is never stopped; the error goes into",
"MCP 도구와 리소스": "MCP tools and resources",
"MCP 서버": "MCP server",
"Next.js 대시보드": "Next.js dashboard",
"Node 고속 수집기": "Node fast collector",
"Python 수집기": "Python collector",
"Python 수집기 CLI 옵션": "Python collector CLI options",
"SUPABASE_URL / SUPABASE_SERVICE_KEY (+ 선택 ANTHROPIC_API_KEY)": "SUPABASE_URL / SUPABASE_SERVICE_KEY (+ optional ANTHROPIC_API_KEY)",
"UTF-8 BOM(\\uFEFF) 머리말": "UTF-8 BOM (\\uFEFF) header",
"[독서동아리] 『소설에서 스크린까지』 강사료 및 원고료 지급": "[Reading club] Fees for “From Novel to Screen”",
"[민원] 공동주택 층간소음 상담 처리 결과 회신": "[Complaint] Reply on inter-floor noise in an apartment",
"can_download() 호출": "can_download() called",
"can_download(oppSeCd, fileOppYn, urtxtYn, 열람제한일)": "can_download(oppSeCd, fileOppYn, urtxtYn, accessLimitDate)",
"charset=utf-8 선언": "charset=utf-8 declared",
"full_collection/0012/44_제목/본문_결재문서본문.pdf": "full_collection/0012/44_title/body_approved.pdf",
"open.go.kr 원문정보": "open.go.kr public documents",
"oppSeCd=1 · urtxtYn=Y · 파일 2건 중 2건 수집": "oppSeCd=1 · urtxtYn=Y · 2 of 2 files collected",
"python open_go_kr_collector.py -k \"운영계획\" -n 50 --zip": "python open_go_kr_collector.py -k \"operation plan\" -n 50 --zip",
"skip · 열람제한": "skip · access-limited",
"stdio — 로컬 프로세스로 실행되며, 외부에 포트를 열지 않습니다.": "stdio — runs as a local process and opens no port to the outside.",
"© 2026 송창기 ·": "© 2026 Changgi Song ·",
"· 배치에서 고르기": "· Pick from the batch",
"· 부분공개 · 제9조 제1항 제5호·제6호": "· Partial · Art. 9(1)5 and 6",
"· 부분공개 · 제9조 제1항 제6호": "· Partial · Art. 9(1)6",
"· 비공개 사유로 제시된 근거: 제9조 제1항 제5호·제6호": "· Grounds cited for withholding: Art. 9(1)5 and 6",
"· 열람제한 · 제9조 제1항 제5호": "· Access-limited · Art. 9(1)5",
"· 제5호: 의사결정·내부검토 과정이 이미 종결되었다면 제9조 제2항에 따라 비공개의 필요성이 없어진 것으로 보아 공개하여 주시기 바랍니다. 진행 중이라 하더라도 비공개 단계와 종료 예정일을 밝혀 주시기 바랍니다.": "· Item 5: if the decision-making or internal-review process has already closed, Article 9(2) removes the need for withholding and the information should be disclosed. If the process is still running, please state which stage it is in and when it is expected to close.",
"· 제6호: 성명·연락처 등 개인을 식별할 수 있는 부분만 마스킹하고 나머지 부분은 제14조에 따라 분리하여 공개하여 주시기 바랍니다. 담당 공무원의 성명·직위는 제6호 라목에 따라 공개 대상입니다.": "· Item 6: mask only what identifies a person — name, contact details and the like — and disclose the rest separately under Article 14. The name and position of the responsible public official are disclosable under Item 6(d).",
"“도서관”": "“도서관”",
"← 배치로 돌아가기": "← Back to the batch",
"「2026년 겨울 독서캠프」 운영 결과 보도자료": "Press release: 2026 winter reading camp results",
"「정보공개법」": "the Information Disclosure Act",
"「철(哲)든 책 그리고 논제」 운영 도서 택배비 지출 ok": "delivery cost for the reading programme ok",
"가. 「2026년 하반기 공공도서관 운영실태 감사 결과 보고」 — 부분공개 결정": "a. “2026 H2 audit of public library operations” — partial disclosure decision",
"감사·감독·검사·규제·입찰계약·인사관리, 의사결정·내부검토 과정 — 업무의 공정한 수행에 현저한 지장": "Audit, supervision, inspection, regulation, tendering or personnel management, and decision-making or internal review — where disclosure would significantly impede the fair conduct of business",
"감사·내부검토": "Audit · internal review",
"감사관": "Audit Office",
"감사보고": "Audit report",
"감사원": "Board of Audit and Inspection",
"감사원 보고 자료(2026년 1/4분기 지출계산서) 제출 ok": "submitted to the Board of Audit (Q1 2026 expense statement) ok",
"개인": "Personal",
"개인정보": "Personal data",
"개인정보 필터": "Personal-data filter",
"건": "items",
"건립·운영 담당자 워크숍 신청": "library workshop registration",
"건에서 멈춥니다.": "items have been collected.",
"검색 · 문서 · 통계": "search · documents · statistics",
"검색 결과": "Results",
"검색 조건": "Search filters",
"검색 조건(키워드·기간·기관·공개구분) → rtnList(JSON)· 상세 HTML· 파일 바이너리": "search filters (keyword, period, agency, disclosure class) → rtnList (JSON)· detail HTML· file bytes",
"검색어": "Search keyword",
"검색어 “도서관” 결과 2건 표시 · 페이지당 50건씩 순회하며": "Query “도서관” — 2 results shown · walking 50 per page until",
"검색어 예시": "Example queries",
"검색어. 빈 문자열이면 최근 문서 전체": "Keyword. Empty means all recent documents",
"검토": "Review",
"검토 0": "Review 0",
"결정": "Decision",
"경기도 성남시": "Seongnam-si, Gyeonggi-do",
"경기도 성남시 · 환경위생과": "Seongnam-si, Gyeonggi-do · Environmental Health Division",
"경기도 성남시 · 환경위생과 · 2026-09-22": "Seongnam-si, Gyeonggi-do · Environmental Health Division · 2026-09-22",
"경영·영업 비밀": "Trade secrets",
"계좌번호": "Account no.",
"공개": "Open",
"공개 (1)": "Open (1)",
"공개 · 완전공개": "Open · full disclosure",
"공개 문서만 수집": "Collect open documents only",
"공개 여부 판단": "Decide disclosure",
"공개구분": "Disclosure class",
"공개구분 (oppSeCd)": "Disclosure class (oppSeCd)",
"공개구분 1(공개) — 모든 파일을 요청합니다.": "Disclosure class 1 (open) — every file is requested.",
"공개구분 2(부분공개) — 공개 파일 1/2건을 수집합니다.": "Disclosure class 2 (partial) — 1 of 2 files is collected.",
"공개방법": "Disclosure method",
"공공데이터 이용조건 준수": "Public-data terms respected",
"공공문서 프리셋": "Public-document presets",
"공표 목적 정보로 같은 호 나목에 해당하며, 사진·영상 속 참여자의 초상권만 별도로 검토합니다.": "Information for publication, covered by Item 6(b); only the portrait rights of people in photos and video need separate review.",
"공표를 목적으로 작성한 정보로 제9조 제1항 각 호에 해당하지 않습니다. 담당 공무원의 성명·직위는 제6호 라목에 따라 공개 대상이며, 사진·영상에 참여자가 식별되면 초상권 검토가 따로 필요합니다.": "Information written for publication, so no ground under Article 9(1) applies. The responsible official's name and position are disclosable under Item 6(d); where participants are identifiable in photos or video, portrait rights need a separate review.",
"공표를 목적으로 작성해 배포한 확정된 정보입니다.": "Final information written and released for publication.",
"교육청": "Education office",
"구분": "Type",
"국가안보": "National security",
"국가안전보장·국방·통일·외교관계 등 — 국가의 중대한 이익을 현저히 해칠 우려": "National security, defence, unification or foreign relations — likely to seriously harm the State's vital interests",
"국가안전보장·국방·통일·외교관계에 관한 사항이 아닙니다.": "Not a matter of national security, defence, unification or foreign relations.",
"국민의 생명·신체 및 재산 보호와 직접 관련된 사항이 아닙니다.": "Not directly related to protecting people's life, body or property.",
"국민의 생명·신체 및 재산의 보호에 현저한 지장을 초래할 우려": "Likely to significantly hinder the protection of people's life, body or property",
"국장급 이상 전용 (urtxtYn=N)": "Director-level only (urtxtYn=N)",
"기간": "Period",
"기관": "Agency",
"기관 기재": "Agency details",
"기관코드 필터 (예:": "Agency-code filter (e.g.",
"기본값": "Default",
"기본값 1.0초, 병렬 실행에서도 워커별 지연을 둡니다. 서버에 부담을 주는 수집은 하지 않습니다.": "1.0 s by default, with a per-worker delay even in parallel runs. We never load the server beyond what it allows.",
"기술 스택": "Tech stack",
"기타": "Other",
"깨진 문자(U+FFFD) 0건": "0 broken characters (U+FFFD)",
"날짜 입력 대기": "Waiting for a date",
"내보내기 사전 검증 —": "Pre-export checks —",
"내부검토(안)": "Internal review (draft)",
"다른 법률이나 법률이 위임한 명령이 비밀·비공개로 규정한 사항이 확인되지 않았습니다.": "Nothing here is classed as secret or withheld by another law or by an order delegated under one.",
"다운로드": "Download",
"담당부서": "Division",
"담당부서 (선택)": "Division (optional)",
"대기 중 · 실행을 누르면 5단계가 진행됩니다": "Idle · press Run and the five stages play out",
"대표자 성명": "Representative name",
"도구 4 · 리소스 2 (stdio)": "4 tools · 2 resources (stdio)",
"도서관": "Library",
"됩니다.": ".",
"로 산출물을 만듭니다(공개 저장소 = 무료).": "in a public repository, so it costs nothing,",
"로 업로드만 합니다. Vercel 빌드 머신은 쓰지 않습니다.": "and uploads it, so no Vercel build machine is used.",
"로컬 수집 모드에서는 같은 구조를 SQLite에 두고, 파일은": "In local mode the same structure lives in SQLite, and files go into 100-item shard folders such as",
"를 등록합니다.": "the server path and command.",
"를 사용합니다. 값이 없으면 대시보드는 “수집된 문서 없음” 상태로 렌더됩니다.": ". Without values the dashboard renders as “no documents collected”.",
"마스킹 대상 개인정보가 없습니다. 공무원의 성명·직위는 제6호 라목에 따라 공개할 수 있습니다.": "No personal data needs masking. The name and position of the public official may be disclosed under Item 6(d).",
"마스킹 필요 항목": "Items to mask",
"메모": "Note",
"메타데이터만 수집": "Metadata only",
"목록 API · 상세 HTML · 파일 3단계": "list API · detail HTML · three-stage files",
"목록 → 상세 → 3단계 다운로드 →": "list → detail → three-stage download →",
"목록 조회": "List query",
"문서 1건": "1 document",
"문서 유형": "Document type",
"문서명": "Document title",
"문서번호": "Document no.",
"문서에 포함된 개인정보": "Personal data in the document",
"민원 개인정보": "Complaint with personal data",
"배치에도 바로 반영": "updates the batch immediately",
"배포 경로 — Vercel 빌드 CPU 0": "Deploy path — zero Vercel build CPU",
"배포 후 운영 도메인이 HTTP 200인지 워크플로가 직접 확인합니다.": "After deploy the workflow itself checks that the production domain answers HTTP 200.",
"법인·단체": "Corporation or body",
"법인·단체·개인의 경영상·영업상 비밀에 관한 사항이 확인되지 않았습니다.": "No corporate, organisational or personal trade secret is present.",
"법적 근거": "Legal basis",
"보도자료": "Press release",
"보도자료 제출(구로": "Press release filed (Guro",
"보도자료 제출(구로도서관 청렴 화초 가꾸기 행사) ok": "press release filed (Guro library integrity gardening event) ok",
"보도자료.hwp": "press-release.hwp",
"보류": "Held",
"복사": "Copy",
"본문": "Body",
"본문 파일 공개 (fileOppYn=Y)": "Body file disclosed (fileOppYn=Y)",
"본문/첨부": "Body / attachment",
"부동산 투기·매점매석 등으로 특정인에게 이익·불이익을 줄 우려가 있는 사항이 아닙니다.": "Not a matter that could give a particular person an advantage or disadvantage through property speculation or hoarding.",
"부분공개": "Partial",
"부분공개 · 개인정보": "Partial · personal data",
"부분공개 · 계좌 마스킹": "Partial · account masked",
"부분공개 · 첨부 비공개": "Partial · attachment withheld",
"부서·담당": "Division · owner",
"분류체계": "Classification",
"붙임 (선택)": "Attachments (optional)",
"비공개 · 열람제한": "Withheld · access-limited",
"비밀 규정": "Secrecy rules",
"빈 값·템플릿 잔여 없음": "No empty fields or template leftovers",
"사유": "Reason",
"상세 HTML 파싱": "Parse detail HTML",
"생년월일": "Date of birth",
"생명·재산": "Life · property",
"생산기관": "Producing agency",
"생산일자": "Produced on",
"서명·직인": "Signature · seal",
"서빙": "Serve",
"서울특별시교육청": "Seoul Metropolitan Office of Education",
"서울특별시교육청 · 감사관 · 2026-10-17": "Seoul Metropolitan Office of Education · Audit Office · 2026-10-17",
"서울특별시교육청 · 평생교육과 · 2026-11-28": "Seoul Metropolitan Office of Education · Lifelong Education Division · 2026-11-28",
"서울특별시교육청 · 행정지원과": "Seoul Metropolitan Office of Education · Administration Division",
"서울특별시교육청 · 행정지원과 · 2026-03-31": "Seoul Metropolitan Office of Education · Administration Division · 2026-03-31",
"서울특별시교육청 · 행정지원과 · 2026-04-03": "Seoul Metropolitan Office of Education · Administration Division · 2026-04-03",
"서울특별시교육청)": "Seoul Metropolitan Office of Education)",
"설명": "Description",
"설치": "Install",
"성명": "Name",
"세션 쿠키 기반. 첫 GET으로 쿠키를 받은 뒤": "Session-cookie based. The first GET sets the cookie; keep it with",
"세션 쿠키가 필요한 구간을 브라우저 세션으로 유지하며 수집합니다. 목록 대량 수집의 기본 경로.": "Collects while holding the session cookie through a browser session. The default path for bulk list collection.",
"소요": "Took",
"수신": "Recipient",
"수신 여부": "Received",
"수집": "Collected",
"수집 건수": "Items collected",
"수집 단계에서는 SQLite(WAL)에 먼저 적재합니다. 네트워크 왕복과 행 제한 없이 쌓고, 필요할 때 Supabase로 옮깁니다.": "Collection loads into SQLite (WAL) first — no network round trip, no row limit — and moves to Supabase when needed.",
"수집 실행": "Run collection",
"수집 통계 요약 (리소스)": "Collection statistics summary (resource)",
"수집기 실행 트리거 (기간·건수 지정)": "Trigger a collector run (period and item count)",
"수집물은 정보공개포털의 공개 원문이며, 재사용 시 공공데이터 이용조건(KOGL)과 출처 표기를 따릅니다.": "Everything collected is a public original from the Information Disclosure Portal; reuse follows the Korea Open Government Licence (KOGL) and cites the source.",
"수집시각": "Collected at",
"수집원": "Source",
"시작일": "Start date",
"실패는 기록하고 넘어간다": "Failures are logged, not fatal",
"실행 이력": "Run history",
"압축 내역": "Archive contents",
"업무협약": "MOU",
"없음": "None",
"에 남깁니다.": "the log.",
"에 서버 경로와": "with",
"역할": "Role",
"연 단위로 기간을 쪼개 전수 수집합니다. 상태 파일을 남겨 다음 실행이 이어서 진행합니다.": "Splits the period by year for a complete collection and keeps a state file so the next run resumes.",
"연결": "Connect",
"연락처 (전화)": "Contact (phone)",
"열람제한일 (선택)": "Access-limit date (optional)",
"오늘": "today",
"오늘-30일": "today − 30 days",
"옵션": "Option",
"완료 후 ZIP 아카이브": "ZIP archive when done",
"완전공개": "Full",
"요청 간 딜레이": "Delay between requests",
"요청 간 딜레이 1초 이상": "At least one second between requests",
"요청 간 딜레이(초) — 서버 부하 방지": "Delay between requests (s) — spare the server",
"요청 전송": "Request sent",
"워커를 나눠 상세·파일을 병렬 처리합니다. 항목별 실패는 로그로 남기고 다음 항목으로 넘어갑니다.": "Splits workers to process details and files in parallel. A failed item is logged and the run moves on.",
"원문등록번호": "Source registration no.",
"원문등록번호 (선택)": "Source registration no. (optional)",
"원문등록번호로 상세 메타데이터와 첨부파일 조회": "Fetch detail metadata and attachments by source registration number",
"원본 식별": "Source identity",
"웹 · MCP": "Web · MCP",
"웹 대시보드:": "Web dashboard:",
"웹은": "The web app uses",
"으로 유지합니다.": "for the rest of the run.",
"은 내려받지 않고 사유를 남깁니다. 부분공개는 파일 공개 여부가 Y인 것만 받습니다.": "are never downloaded; the reason is recorded. For partial disclosure only files flagged Y are fetched.",
"일반 행정문서": "General administrative document",
"입력 → 출력": "Input → output",
"파일 해석· AI": "File parsing · AI",
"적재· 질의": "Load · query",
"주무관": "Officer",
"5번 검토 의견 뒤에 덧붙일 문장이 있으면 적으세요.": "Add any extra sentence after review opinion 5 here.",
"‘기타’를 골랐을 때만 적습니다": "Only when \"Other\" is selected",
"공개를 청구하는 정보의 내용을 구체적으로 적으세요. 문서명·생산기관·생산일자·원문등록번호가 있으면 함께 적으면 특정이 빨라집니다.": "Describe the information you are requesting. Adding the document title, producing agency, production date and source registration number makes identification faster.",
"과장": "Section head",
"팀장": "Team lead",
"교육청 예시 기관으로 기관명·담당부서 채우기": "Fill agency and department with a sample education office",
"중앙부처 예시 기관으로 기관명·담당부서 채우기": "Fill agency and department with a sample ministry",
"지자체 예시 기관으로 기관명·담당부서 채우기": "Fill agency and department with a sample local government",
"기관 유형 빠른 프리셋 — 이의신청서": "Agency-type quick presets — objection",
"기관 유형 빠른 프리셋 — 청구서": "Agency-type quick presets — request",
"기관 유형 빠른 프리셋 — 행정심판 청구서": "Agency-type quick presets — administrative appeal",
"대상 문서를 고르면 비공개 사유와 분리공개 요지가 자동으로 채워집니다. 자유롭게 고쳐 쓰세요.": "Pick a target document to fill the exemption ground and the partial-disclosure summary automatically. Edit freely.",
"대상 문서를 고르면 이유가 자동으로 채워집니다. 자유롭게 고쳐 쓰세요.": "Pick a target document to fill the reason automatically. Edit freely.",
"대상 문서를 고르면 취지가 자동으로 채워집니다.": "Pick a target document to fill the purpose automatically.",
"변호사·법무사 등": "Lawyer or judicial scrivener",
"본인 확인이 필요할 때만": "Only if identity verification is required",
"시·도, 시·군·구, 도로명, 상세주소": "Province, city/county/district, street, unit",
"시·도, 시·군·구, 도로명": "Province, city/county/district, street",
"예: 「2026년 겨울 독서캠프」 운영 결과 보도자료 원문 공개 청구": "e.g. request for the press release on the 2026 winter reading camp",
"예: 결정 통지서 사본 1부": "e.g. one copy of the decision notice",
"예: 서울특별시교육청": "e.g. Seoul Metropolitan Office of Education",
"예: 신분증 사본 1부": "e.g. one copy of an ID",
"예: 중앙행정심판위원회(국민권익위원회)": "e.g. Central Administrative Appeals Commission",
"예: 행정지원과": "e.g. Administrative Support Division",
"이의신청 대상 문서 선택": "Select the document for the objection",
"행정심판 청구 대상 문서 선택": "Select the document for the administrative appeal",
"판정 목록에서 문서 선택": "Select a document from the verdict list",
"인쇄 후 직접 기재해도 됩니다": "You may fill it in by hand after printing",
"주소와 다르게 송달받을 곳이 있으면 적습니다": "Where service should go if different from the address",
"자동화": "Automation",
"재시도": "Retries",
"재판·수사": "Trial · investigation",
"저장": "Store",
"적재 · 질의": "Load · query",
"전송": "Transport",
"전자우편": "Email",
"전체": "All",
"접수·청구번호 (선택)": "Receipt / request no. (optional)",
"접수번호": "Receipt no.",
"접수일": "Received on",
"정밀 · 병렬": "exact · parallel",
"정보공개포털의 사전정보공표 원문정보. 목록 조회 API, 상세 HTML, 파일 전송 API 세 가지 표면을 제공합니다.": "The pre-disclosure documents of the Information Disclosure Portal. The portal exposes three surfaces: a list API, the detail HTML and a file-transfer API.",
"제1호": "Item 1",
"제2호": "Item 2",
"제3호": "Item 3",
"제4호": "Item 4",
"제5호": "Item 5",
"제6호": "Item 6",
"제7호": "Item 7",
"제8호": "Item 8",
"제9조 제1항 각 호 해당 없음 — 공개 대상 정보": "No ground under Article 9(1) — disclosable",
"제9조 제1항 제1호~제8호 대조": "Checked against Art. 9(1)1–8",
"제목": "Title",
"종료일": "End date",
"주민등록번호": "Resident registration no.",
"주소": "Address",
"중앙부처": "Central ministry",
"지자체": "Local government",
"지출결의서": "Expenditure slip",
"진행 중인 재판이나 수사·형 집행 등에 관한 사항이 아닙니다.": "Not about a pending trial, investigation or execution of sentence.",
"참고사진.zip": "photos.zip",
"처럼 100건 단위 샤드 폴더에 저장합니다. 파일 텍스트는 PDF(": ", in 100-item shards. File text is extracted from PDF (",
"첨부": "Attachment",
"첨부 파일 · 접근 제한": "Attachments · access limits",
"첨부 파일 공개 (fileOppYn=Y)": "Attachment disclosed (fileOppYn=Y)",
"첨부·본문": "Attachments · body",
"청구일": "Requested on",
"청렴 화초 가꾸기 행사)": "integrity gardening event)",
"총 건수·기관별 top 10·최근 수집 이력": "Totals · top 10 agencies · recent collection history",
"최근 수집 문서 50건 (리소스)": "50 most recently collected documents (resource)",
"최대 수집 건수 (페이지당 50건 순회)": "Maximum items (50 per page)",
"코드": "Code",
"크기": "Size",
"키워드·날짜·기관·공개구분으로 문서 검색": "Search documents by keyword, date, agency or disclosure class",
"텍스트 · 요약": "Text · summary",
"텍스트 추출 → 6W 요약": "text extraction → 6W summary",
"투기·이익": "Speculation · advantage",
"파이프라인 요약": "Pipeline summary",
"파일": "File",
"파일 공개": "File disclosed",
"파일 텍스트(PDF·HWP·HWPX·DOCX·XLSX)를 추출해 6W 요약·한 줄 요약·BRM 분류·결재선을 붙입니다.": "Extracts file text (PDF, HWP, HWPX, DOCX, XLSX) and attaches a 6W summary, a one-line summary, a BRM class and the approval chain.",
"파일 해석 · AI": "File parsing · AI",
"판정": "Verdict",
"판정 결과": "Verdict result",
"판정 메모.": "verdict note.",
"판정 실행 · 배치에 반영": "Run verdict · apply to batch",
"페이지 순회 · 3단계 다운로드": "page walk · three-stage download",
"프리셋을 누르면 아래 입력값이 채워지고 오른쪽 판정이 갱신됩니다. 값을 고치면": "Pick a preset to fill the fields below and refresh the verdict on the right. Edit a value and it",
"한국어로 보기": "View in Korean",
"해당 0": "Applies 0",
"해당 없음": "Not applicable",
"해당 없음 8": "No ground 8",
"해석": "Parse",
"행 삭제": "Delete row",
"형식": "Format",
"환경변수": "Environment variables",
"휴대전화": "Mobile",
"＋ 새 문서 추가": "＋ Add a document",
"기관 유형 빠른 프리셋": "Quick agency presets"
};
  var RULES = [["(\\d[\\d,]*)건 중 (\\d[\\d,]*)건 수집", "g", "$1 of $2 items collected"], ["(\\d[\\d,]*)건", "g", "$1 items"], ["(\\d+)부", "g", "$1 copy"], ["제(\\d)호", "g", "Item $1"], ["최종 갱신 ([\\d\\-.]+)", "g", "last updated $1"]];
  var TITLE_EN = "open.go.kr document pipeline — architecture, disclosure verdict and request procedure";
  var META_EN = {"description": "open.go.kr public-document pipeline: interactive architecture, search-flow simulator, batch disclosure verdicts against Article 9(1) 1–8, an agency comparison table with disclosure rate and withholding grounds, and a one-click request package."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var applied = false;
  var tText = [], tAttr = [], tBlock = [];

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        if (el.getAttribute('data-ls-attr-' + a) === '1') continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) {
          el.setAttribute('data-ls-ko-' + a, v);
          el.setAttribute('data-ls-attr-' + a, '1');
          el.setAttribute(a, t);
          tAttr.push([el, a]);
        }
      }
    }
  }

  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      var node = jobs[i][0], raw = node.nodeValue;
      tText.push([node, raw]);
      if (!jobs[i][2]) { node.nodeValue = jobs[i][1]; continue; }
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      node.nodeValue = lead + jobs[i][1] + trail;
    }
  }

  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';
  var KEEP = 'canvas,svg,[id],table,ul,ol,pre,code';

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(KEEP)) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      tBlock.push([el, el.innerHTML]);
      el.innerHTML = t; // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 영문 번역 사전의 값(사용자 입력 아님)
    }
  }

  function applyAll() {
    applyBlocks(document.body);
    applyTextNodes(document.body);
    applyAttrs(document.body);
    if (TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
    document.documentElement.setAttribute('data-lang', 'en');
  }

  function restoreAll() {
    for (var i = tText.length - 1; i >= 0; i--) {
      try { tText[i][0].nodeValue = tText[i][1]; } catch (e) {}
    }
    for (var j = tAttr.length - 1; j >= 0; j--) {
      var el = tAttr[j][0], a = tAttr[j][1];
      var ko = el.getAttribute('data-ls-ko-' + a);
      if (ko != null) el.setAttribute(a, ko);
      el.removeAttribute('data-ls-attr-' + a);
      el.removeAttribute('data-ls-ko-' + a);
    }
    for (var k = tBlock.length - 1; k >= 0; k--) {
      try { tBlock[k][0].innerHTML = tBlock[k][1]; } catch (e) {} // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 문서 로드 때 저장해 둔 원래 정적 HTML 복원
    }
    tText = []; tAttr = []; tBlock = [];
    document.documentElement.setAttribute('data-lang', 'ko');
  }

  var pending = false, obs = null;
  function watch() {
    if (obs) return;
    obs = new MutationObserver(function () {
      if (pending || !applied) return;
      pending = true;
      setTimeout(function () { pending = false; if (applied) applyAll(); }, 80);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.__LS_HOST = {
    apply: function () {
      if (applied) return;
      applied = true;
      applyAll();
      watch();
    },
    restore: function () {
      if (!applied) return;
      applied = false;
      if (obs) { obs.disconnect(); obs = null; }
      restoreAll();
    },
    get applied() { return applied; }
  };

  function boot() {
    var sync = function () {
      if (document.documentElement.lang === 'en') window.__LS_HOST.apply();
      else window.__LS_HOST.restore();
    };
    sync();
    /* the host decides the language itself — follow html[lang] wherever it changes */
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] });
    /* mirror the host's own KO/EN control into the overlay */
    Array.prototype.forEach.call(document.querySelectorAll('#langKo,#langEn,.lang button[data-setlang],.lang-sw button[data-lang]'), function (b) {
      b.addEventListener('click', function () { setTimeout(sync, 40); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
