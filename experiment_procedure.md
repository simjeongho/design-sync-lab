# `/design-sync` 검증 실험 절차서

Claude Code의 `/design-sync`가 Vue 디자인 시스템을 Claude Design으로 보낼 때
**무엇을, 어떻게** 보내는지 통제된 조건에서 검증한다.

---

## 검증 질문

| # | 질문 | 답을 주는 단계 |
|---|------|----------------|
| Q0 | Storybook 없는 Vue DS도 `/design-sync`가 받는가? (사내 DS에 Storybook 선행 구축이 필요한가?) | Stage 1 |
| Q1 | Storybook 유무가 sync 성공/품질에 영향을 주는가? | Stage 1 vs Stage 2 |
| Q2 | 캔버스 컴포넌트는 **원본 소스** / **빌드된 dist 아티팩트** / **story 소스** 중 무엇에서 오는가? | Stage 3 (tracer) |

> 핵심 원칙: **사내 DS에 Storybook을 미리 구축하지 말 것.** 필요한지(Q0)를 미니 DS로 먼저 확인한다.

---

## ⚠️ 진행 중 반드시 지킬 규칙

1. **Claude Code에게 "build 에러 고쳐줘"라고 맡기지 말 것.** 코드를 멋대로 바꿔 tracer를 날리고 실험을 망친다. 에러가 나면 **메시지 전문만 확보**하고, 코드는 원본을 유지한다.
2. **각 sync 직후 즉시 캡처.** sync는 같은 claude.ai/design 프로젝트에 누적되므로, 단계별 비교를 위해 그때그때 스크린샷·로그를 남긴다.
3. **Stage 3는 순서 엄수.** 빌드 → 소스만 수정 → 빌드 안 함 → sync. 순서가 틀리면 판별 불가.

---

## Stage 0 — 사전 준비

- [ ] `node -v` (18+ 권장)
- [ ] Claude Code 로그인 + 유료 플랜(Pro/Max/Team/Enterprise) 확인
- [ ] Claude Code에서 `/design-sync` 노출 확인 — 없으면 `/update` 후 **새 세션**에서 재확인
- [ ] 브라우저에서 claude.ai/design 접속 가능 확인 (캔버스 관찰용)

---

## Stage 0.5 — 빌드 정상화 (현재 막힌 지점)

> 목적: `npm run build` 실패 원인이 **코드**인지 **환경**인지 확정한다.

1. `Button.vue`를 **원본(tracer 포함)** 으로 되돌린다.
   - tracer `[TRACER:BUILT-v1]`가 template에 있어야 하고, variant 같은 추가 로직이 없어야 한다.
2. 클린 설치:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
   - **기록**: install이 에러 없이 끝나는가? 사내 프록시/TLS 환경이면 실패 가능
     (예전 `NODE_EXTRA_CA_CERTS` 이슈 계열) → 실패 시 로그 전문 확보.
3. 빌드:
   ```bash
   npm run build
   ```
4. **분기**
   - 성공 → `dist/` 생성 확인 후 Stage 1로.
   - 여전히 실패 → **에러 메시지 전문**을 확보. 코드가 원본(문법 정상)인데도 실패하면
     원인은 코드가 아니라 환경(플러그인 설치 누락·Node 버전·프록시)이다.

---

## Stage 1 — Storybook 없이 sync (Q0)

> 이 상태에 `.storybook/` 폴더가 **없어야** 한다. Storybook 파일은 `_stage2_storybook/`에 격리돼 있다.

1. (선택) `npm run build` — dist 미리 생성
2. 이 폴더에서 Claude Code를 열고:
   ```
   /design-sync
   ```
3. **기록**
   - 거부/경고 문구가 뜨는가? ("디자인 시스템 소스 아님", "Storybook 필요" 등) → 전문 캡처
   - 진행 로그 전체 캡처
   - 받아지면 → claude.ai/design 캔버스에 Button/Input/TextArea 렌더 스크린샷
4. **판정**
   - 성공 → Q0 = "Storybook 없어도 됨" (폴백 source-shape 존재)
   - 거부 → Q0 = "필수" → 사내 적용 시 Storybook 구축이 선행 조건

---

## Stage 2 — Storybook 추가 후 재sync (Q1)

1. 설치:
   ```bash
   npm install --save-dev @storybook/vue3-vite storybook
   ```
2. 준비된 파일을 제자리로 이동:
   ```bash
   mkdir -p .storybook
   mv _stage2_storybook/main.js .storybook/main.js
   mv _stage2_storybook/Button.stories.js src/Button.stories.js
   ```
3. (선택, 동작 확인) `npx storybook dev -p 6006` → story 렌더 확인 후 종료
4. 재실행:
   ```
   /design-sync
   ```
5. **기록**: Stage 1 대비 (a) 성공 여부 변화, (b) 프리뷰 품질·개수,
   (c) 로그에 "story / preview / compile" 언급이 새로 생기는지.
   Stage 1이 실패했다면 여기서 성공하는지가 "Storybook 필수" 결정적 증거.

---

## Stage 3 — 소스 vs dist 판별 (Q2, tracer) — **순서 엄수**

1. `src/Button.vue`의 tracer가 `[TRACER:BUILT-v1]`인지 확인
2. **먼저 빌드**:
   ```bash
   npm run build
   ```
   → dist 안 컴파일된 Button = `BUILT-v1`
3. `src/Button.vue`를 열어 tracer만 수정: `BUILT-v1` → `SRC-v2`. **다시 빌드하지 않는다.**
   - 현재 상태: **소스 = SRC-v2, dist = BUILT-v1** (의도적 불일치)
4. (Stage 2 거쳤으면) story의 `[STORY-ONLY-WRAPPER]`는 그대로 둔다.
5. `/design-sync` 실행 — **로그에 build/compile이 도는지 주시**
   (돌면 dist가 SRC-v2로 덮여 tracer 무효화 → 그 자체가 "소스 기반" 증거)
6. claude.ai/design 캔버스에서 **Button 마커 확인**

**해석 표**

| 캔버스에서 보이는 것 | 결론 |
|----------------------|------|
| `[TRACER:BUILT-v1]`  | 컴파일된 **dist 아티팩트** 사용 (재컴파일 안 함) |
| `[TRACER:SRC-v2]`    | sync 시점에 **원본 소스를 재컴파일**해서 사용 |
| `[STORY-ONLY-WRAPPER]`도 함께 보임 | preview 구성이 **story 소스**에서 옴 |

7. **기록**: 마커가 찍힌 캔버스 스크린샷 = 반박 불가 증거

---

## Stage 4 — 결과 정리 (PM 보고)

- Q0 / Q1 / Q2 각각을 **[가설 → 방법 → 관찰(스크린샷) → 결론]** 형식으로 정리
- **Q0 결론(사내 DS에 Storybook 구축 필요 여부 + 공수)** 을 선행조건 항목으로 상단 배치
  — PM이 가장 알고 싶어할 일정/리소스 판단 근거
- 각 Stage의 캔버스 스크린샷 + tracer 마커를 증거로 첨부

---

## 체크리스트 요약

- [ ] Stage 0: 환경 확인
- [ ] Stage 0.5: 원본 복구 → 빌드 정상화 (에러 시 로그 확보)
- [ ] Stage 1: Storybook 없이 sync → 반응 기록 (Q0)
- [ ] Stage 2: Storybook 추가 후 sync → 비교 (Q1)
- [ ] Stage 3: tracer로 소스/dist/story 판별 (Q2)
- [ ] Stage 4: PM 보고 정리

---

## 막히면

각 단계에서 **로그·스크린샷·에러 전문**을 확보해 공유. 특히:
- Stage 0.5에서 빌드가 계속 실패 → 원본 코드 + 에러 전문 (코드 vs 환경 판별)
- Stage 1에서 거부 → Stage 2 세팅 조정 필요할 수 있음