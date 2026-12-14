# 폐쇄망·망분리에서 쓰기 — 원본 미전송 · 로컬 sLLM

이 시스템은 태생이 **기관 내부에서 도는 수집기 + MCP 서버 + 대시보드**입니다. 쇼케이스 페이지도 서버 없이 브라우저에서만 계산합니다.
이 문서는 망분리 환경에서 무엇이 어디로 가고, 어떻게 돌리는지를 정리합니다.

---

## 1. 원본은 나가지 않는다

- **판정·서식 생성은 전부 브라우저 안에서** 끝납니다(`.doc` 6종 · `.zip` · CSV · `.ics`). 생성 중 외부 전송은 **0 B**입니다.
- 수집 결과는 로컬 `metadata.md` + 원문 파일 + `collection_log.csv`, 또는 기관이 지정한 Supabase(Postgres)에만 쌓입니다.
- MCP 서버는 **stdio** 로 돕니다 — 포트를 열지 않고, 같은 PC의 클라이언트(Claude Code·Desktop)만 호출합니다.
- 쇼케이스가 페이지를 열 때 받는 외부 자산은 **한 건**입니다: `https://changgi.archives.ai.kr/hub/hub-nav.js`(상단 공통 내비게이션).
  폐쇄망 반입 시 이 `<script>` 한 줄을 지우거나 로컬 사본으로 바꾸십시오. 그러면 로드부터 외부 요청이 0이 됩니다.

```bash
# 외부 요청 남았는지 확인
grep -o 'https\?://[^"'"'"' ]*' docs/index.html | sort -u   # 링크만 남고 자산 URL이 없어야 함
```

## 2. 반입 절차

```bash
# 1) 준비 PC — 쇼케이스와 코드 묶음
git clone https://github.com/changgi/open-go-kr-archive.git && cd open-go-kr-archive
tar -czf ogk.tgz docs/ collector/ mcp-server/ supabase/ package.json
sha256sum ogk.tgz > ogk.tgz.sha256

# 2) 반입 심사 — 해시·파일 목록·외부 도메인 확인

# 3) 내부 서버 — 쇼케이스만 (정적)
sudo mkdir -p /var/www/ogk && sudo tar -xzf ogk.tgz -C /var/www/ogk --strip-components=0
#   http://<내부주소>/docs/ → 판정·서식 생성까지 그대로

# 4) 수집기 — 기관 프록시를 통해 open.go.kr 에 접근하는 구간만 망을 통과
python3 collector/open_go_kr_collector.py --proxy http://<사내프록시>:8080
```

- 수집 대상(open.go.kr)이 외부라 **수집 구간만** 프록시를 씁니다. 판정·서식·MCP 질의는 내부에서 끝납니다.
- 수집이 불가능한 폐쇄망이라면, 이미 받아 둔 원문 묶음(또는 기관 정보공개 시스템 내보내기)을 같은 형식으로 넣어 동작시킬 수 있습니다.

## 3. 모델은 이 PC 안에 (요약·분류가 필요할 때)

원문 PDF·HWP의 요약·분류(`collector/detail_collect.mjs`)만 모델이 필요합니다. 이때도 **루프백**에만 붙입니다.

```bash
ollama pull exaone3.5:7.8b          # 준비 PC에서 받아 ~/.ollama/models 복사 반입
OLLAMA_HOST=127.0.0.1:11434 ollama serve

# vLLM (GPU 서버)
python -m vllm.entrypoints.openai.api_server \
  --model ./models/EXAONE-3.5-8B-Instruct --host 127.0.0.1 --port 8000
```

| 모델 | 크기 | 이 작업에서의 강점 | 주의 |
|---|---|---|---|
| **EXAONE 3.5** | 2.4B / 7.8B | 한국어 공문서 요약·분류 | 상업 이용 별도 협의 |
| **Gemma 3** | 4B / 12B | 4B는 CPU에서도 동작 | Gemma 라이선스 확인 |
| **HyperCLOVA X SEED** | 3B / 8B | 한국어 특화 | 사용 약관·반입 심사 |
| **Qwen2.5** | 3B / 7B | 요약·정리 안정 | 한국어 행정 용어는 EXAONE보다 약함 |

- 원격 주소(`http://` 사내 서버)는 기관 정책 검토 후에만. 코드는 주소를 막지 않으므로 이 선은 사람이 지킵니다.
- 모델은 **요약·분류 후보**만 냅니다. 공개 여부 판정은 규칙(`can_download()` + 제9조 제1항)이 하고, 확정은 담당자가 합니다.

## 4. 사람이 판단한다

- 판정은 **조문 대조 규칙**의 결과이고, 화면에 근거 호(제1~8호)를 함께 보여 줍니다. 근거가 비면 "사유 미확인"으로 남습니다.
- 서식(검토의견서·청구서·이의신청서·행정심판 청구서)은 결재 전에 담당자가 문구를 확인해야 합니다.
- `/admin`·API 키·Supabase 키는 `.env`에만 두고, 저장소에 넣지 않습니다(`.env.example`은 자리표시자).

## 5. 장애 대응

| 증상 | 확인 | 조치 |
|---|---|---|
| 페이지가 흰 화면 | 콘솔 오류 | `hub-nav.js` 차단 여부 — 폐쇄망이면 그 줄을 지운다 |
| `.doc`이 안 열림 | 다운로드 정책 | 브라우저 다운로드 허용 또는 내부 결재 시스템에 붙여 열기 |
| `.zip` 풀기 실패 | 압축 방식 | 무압축(store) ZIP + 파일명 UTF-8 플래그 `0x0800` — 구형 도구는 UTF-8 플래그를 무시할 수 있음 |
| 수집이 0건 | 프록시·차단 | 사내 프록시 경유, 요청 간격 상향(`--delay`), 로그 `collection_log.csv` 확인 |
| MCP 도구가 안 보임 | `.mcp.json` 경로 | `mcp-server/`에서 `npm install` 후 절대 경로로 등록 |
