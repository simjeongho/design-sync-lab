# mini-vue-ds — `/design-sync` 검증용 미니 디자인 시스템

Vue 3 + Vite(라이브러리 모드) 기반의 3-컴포넌트(Button / Input / TextArea) 미니 디자인 시스템.
목적은 **하나**: Claude Code의 `/design-sync`가 사내 Vue 디자인 시스템을 Claude Design으로
보낼 때 **무엇을**, **어떻게** 보내는지 통제된 조건에서 관찰하는 것.

---

## 검증 질문 (3층으로 분리)

| # | 질문 | 답을 주는 단계 |
|---|------|----------------|
| Q0 | Storybook 없는 Vue DS도 `/design-sync`가 받는가? (사내 DS에 Storybook 선행 구축이 필요한가?) | Stage 1 |
| Q1 | Storybook 유무가 sync 성공/품질에 영향을 주는가? | Stage 1 vs Stage 2 비교 |
| Q2 | 캔버스의 컴포넌트는 **원본 소스**에서 오는가, **빌드된 dist 아티팩트**에서 오는가, **story 소스**에서 오는가? | Stage 3 (tracer) |

핵심: **사내 DS에 Storybook을 미리 구축하지 말 것.** 필요한지 여부(Q0)를 이 미니 DS로 먼저 확인한다.

---

## 사전 준비

```bash
npm install
```

---

## Stage 1 — Storybook 없이 sync (Q0)

이 저장소는 기본 상태에서 **Storybook이 설치/구성돼 있지 않다.** 그대로 시도한다.

```bash
# (선택) 아티팩트를 미리 만들어 둔다
npm run build          # → dist/ 생성

# Claude Code를 이 폴더에서 열고
/design-sync
```

**관찰 포인트**
- 거부/경고("디자인 시스템 소스가 아니다", "Storybook이 필요하다" 등)가 뜨는가?
  - 뜬다 → **Q0 = Storybook(또는 특정 구조) 필수.** 사내 적용 시 Storybook 구축이 선행 조건.
- 그냥 받아서 캔버스에 Button/Input/TextArea가 렌더되는가?
  - 된다 → **Q0 = 없어도 됨.** 폴백 source-shape가 존재.

경고 문구·진행 로그를 **그대로 캡처**해 둘 것 (PM 보고 증거).

---

## Stage 2 — Storybook 추가 후 재sync (Q1)

```bash
npm install --save-dev @storybook/vue3-vite storybook

# 준비된 stage-2 파일을 제자리로 이동
mkdir -p .storybook
mv _stage2_storybook/main.js .storybook/main.js
mv _stage2_storybook/Button.stories.js src/Button.stories.js

# (동작 확인용, 선택) npx storybook dev -p 6006
```

그런 다음 다시:

```bash
/design-sync
```

**관찰 포인트**: Stage 1과 비교해 (a) 성공 여부, (b) 컴포넌트 프리뷰 품질/개수,
(c) 진행 로그에 "story", "preview", "compile" 류 언급이 생기는지.
Stage 1이 실패했다면 여기서 성공하는지가 곧 "Storybook 필수" 증거.

---

## Stage 3 — 소스 vs dist 판별 (Q2, tracer)

**순서가 중요하다. 반드시 이 순서로.**

1. `src/Button.vue`의 tracer가 `[TRACER:BUILT-v1]`인 상태에서 **먼저 빌드**한다.
   ```bash
   npm run build      # dist/ 안 컴파일된 Button = BUILT-v1
   ```
2. 이제 `src/Button.vue`를 열어 tracer만 바꾼다. **빌드하지 않는다.**
   ```
   [TRACER:BUILT-v1]   →   [TRACER:SRC-v2]
   ```
   이 시점: **소스 = SRC-v2, dist = BUILT-v1** (의도적 불일치)
3. (Stage 2를 거쳤다면) story의 `[STORY-ONLY-WRAPPER]`는 그대로 둔다.
4. `/design-sync` 실행 → **Claude Design 캔버스에서 Button에 찍힌 마커를 확인.**

**해석 표**

| 캔버스에서 보이는 것 | 결론 |
|----------------------|------|
| `[TRACER:BUILT-v1]`  | 컴파일된 **dist 아티팩트** 사용 (재컴파일 안 함) |
| `[TRACER:SRC-v2]`    | sync 시점에 **원본 소스를 재컴파일**해서 사용 |
| `[STORY-ONLY-WRAPPER]`도 함께 보임 | preview 구성이 **story 소스**에서 옴 |

> ⚠️ 함정: `/design-sync`가 자체적으로 빌드를 돌리면 dist가 SRC-v2로 갱신돼 구분이 무의미해진다.
> 진행 로그에 build/컴파일이 도는지 확인하고, 돈다면 "그 자체가 소스 기반이라는 증거"로 기록.

---

## PM 보고 프레임

가설(3층 중 무엇을 쓰는가) → 방법(source/dist/story에 서로 다른 마커를 심은 통제 실험)
→ 관찰(캔버스 스크린샷 + 마커) → 결론(위 해석 표) → 선행조건(Q0: Storybook 필요 여부와 공수).

마커가 찍힌 캔버스 스크린샷이 곧 반박 불가능한 증거가 된다.

---

## 파일 구조

```
mini-vue-ds/
├── package.json          # Vite 라이브러리 모드, Stage1엔 Storybook 없음
├── vite.config.js        # 표준 Vue 컴포넌트 라이브러리 빌드
├── src/
│   ├── index.js          # 라이브러리 엔트리
│   ├── Button.vue        # ← tracer 마커 보유
│   ├── Input.vue
│   └── TextArea.vue
└── _stage2_storybook/    # Stage 2에서 .storybook/ 및 src/로 이동
    ├── main.js
    └── Button.stories.js
```
