# 새 로고와 로고 색(조합 A) 적용 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 모든 페이지의 색을 새 로고 색(조합 A)으로 바꾸고, 머리 부분 로고와 아이콘을 새 로고로 교체한다.

**Architecture:** `globals.css`의 `@theme`에서 Tailwind 회색 단계(`--color-gray-*`) 값을 소나무·세이지 단계로 다시 정의하고, 새 색 이름 `brand`, `brand-ink`를 추가한다. 보라(`purple-*`) 클래스는 `brand` 이름으로 바꾼다. 아이콘 PNG는 보내 준 SVG를 헤드리스 Chrome으로 그려 만든다.

**Tech Stack:** Next.js 16, Tailwind CSS v4 (`@theme`), `tsx --test` (Node 내장 테스트 실행기)

**Spec:** `docs/superpowers/specs/2026-12-03-logo-palette-design.md`

## Global Constraints

- 색은 로고 다섯 색(`#1F3A32`, `#DCE6DC`, `#F2B33D`, `#5E8C77`, `#3F6B5A`)과 그 둘을 섞은 중간 단계만 쓴다.
- 회색 단계 값: 950 `#172D27`, 900 `#1F3A32`, 800 `#284539`, 700 `#34574A`, 600 `#5E8C77`, 500 `#9AAFA2`, 400 `#B4C4B8`, 300 `#C3D1C6`, 200 `#D0DCD2`, 100 `#DCE6DC`.
- `brand` = `#F2B33D`, `brand-ink` = `#1F3A32`.
- 글자 대비는 바탕 대비 4.5:1 이상.
- 화면 배치, 글꼴, 문구는 바꾸지 않는다. 카카오·구글·인스타그램 고유 색은 그대로 둔다.
- 로고 SVG 안의 색과 모양은 바꾸지 않는다.

## Review Focus

- 메리골드 버튼 위에 흰 글자(`text-white`)가 남으면 대비 1.9:1로 읽기 어렵다. 보라 버튼을 바꾼 모든 곳에서 글자가 `text-brand-ink`여야 한다. Task 3의 테스트가 `bg-brand` 줄의 `text-white`를 잡는다.
- 오류 글자 `text-red-400`은 새 바탕에서 4.4:1이다. Task 3에서 `text-red-300`으로 바꾸고 테스트가 남은 `text-red-400`을 잡는다.
- 입력칸 포커스 테두리가 보라였던 곳(`focus:border-purple-*`)이 바뀌지 않으면 포커스 표시가 사라지거나 보라가 남는다. Task 3의 보라 검색 테스트가 잡는다.
- 아이폰 홈 화면 아이콘의 투명한 모서리가 검게 보일 수 있다. Task 2에서 홈 화면용 PNG는 모서리 없는 정사각형으로 만들고 투명 픽셀이 없는지 확인한다.
- 관리자 차트처럼 Tailwind 클래스가 아닌 직접 적은 색은 회색 재정의로 바뀌지 않는다. Task 4의 테스트가 옛 회색·보라 hex를 잡는다.

---

### Task 1: 색 단계(토큰) 정의와 대비 테스트

**Files:**
- Modify: `src/app/globals.css`
- Create: `src/lib/palette.test.ts`

**Interfaces:**
- Produces: Tailwind 클래스 `bg-brand`, `text-brand`, `border-brand`, `text-brand-ink`, `bg-brand/15` 등. 회색 클래스는 이름 그대로 새 값.

- [ ] **Step 1: 실패하는 테스트 작성** — `palette.test.ts`가 `globals.css`를 읽어 `--color-gray-*`, `--color-brand`, `--color-brand-ink` 값을 뽑고 대비를 계산한다.
  - `gray-100` / `gray-900` ≥ 9 , `gray-400` / `gray-900` ≥ 4.5, `gray-500` / `gray-900` ≥ 4.5, `gray-500` / `gray-800` ≥ 4.5, `brand-ink` / `brand` ≥ 4.5, `brand` / `gray-900` ≥ 4.5.
  - `gray-900` 값이 `#1F3A32`(로고 바탕과 같음)인지 확인.
- [ ] **Step 2: 실행해 실패 확인** — `npx tsx --test src/lib/palette.test.ts` → 값을 못 찾아 FAIL.
- [ ] **Step 3: `globals.css`에 `@theme { --color-gray-50 … --color-gray-950; --color-brand; --color-brand-ink }` 추가** (Global Constraints 값. 50은 `#EEF3EE`).
- [ ] **Step 4: 테스트 통과 확인** — 같은 명령 → PASS.
- [ ] **Step 5: 커밋** — `feat: 로고 색으로 회색 단계와 brand 색 정의`

### Task 2: 로고와 아이콘 교체

**Files:**
- Create: `public/logo.svg` (보내 준 텍스트 로고 그대로), `public/app-icon.svg` (보내 준 앱 아이콘 그대로)
- Replace: `public/icon-32.png`, `src/app/icon.png`, `src/app/favicon.ico`(32px PNG), `public/apple-touch-icon.png`(180), `public/icon-192.png`, `public/icon-512.png`
- Delete: `public/logo.png`, `public/trove-icon.png`
- Modify: `src/components/header.tsx`, `src/app/layout.tsx` (`themeColor` → `#1F3A32`), `public/manifest.json` (`theme_color`, `background_color` → `#1F3A32`)

- [ ] **Step 1: PNG 만들기** — 탭 아이콘(32)은 둥근 SVG 그대로, 홈 화면용(180, 192, 512)은 `rx`를 0으로 바꾼 사본을 헤드리스 Chrome으로 그린다. 만드는 스크립트는 세션 임시 폴더에 둔다.
- [ ] **Step 2: 확인** — `file`로 크기 확인, 홈 화면용 PNG의 네 모서리 픽셀이 `#1F3A32`이고 투명이 아닌지 확인.
- [ ] **Step 3: 머리 부분 교체** — `header.tsx`의 `<Image src="/logo.png">`와 "Trovely" `<span>`을 `<Image src="/logo.svg" alt="Trovely" width={91} height={40} priority />` 하나로 바꾼다(비율 701:309). 링크의 `aria-label`은 유지. 추가 버튼은 Task 3에서 바꾼다.
- [ ] **Step 4: 다른 곳에서 옛 로고 파일을 쓰는지 검색** — `grep -rn "logo.png\|trove-icon" src public` 결과 없음.
- [ ] **Step 5: `npm run build` 통과 후 커밋** — `feat: 새 텍스트 로고와 앱 아이콘으로 교체`

### Task 3: 보라를 brand로 바꾸기 (사용자 화면과 관리자 화면 클래스)

**Files:**
- Modify: `grep -rln "purple\|violet" src` 결과 파일 전부(약 33개), `src/app/(main)/reels/[id]/page.tsx:181`, `src/app/(main)/tags/tag-manager.tsx:171-174`
- Modify: `src/lib/palette.test.ts`

규칙:
- `bg-purple-500/600/700` → `bg-brand`(눌렀을 때는 `hover:bg-brand/90`), 같은 요소의 `text-white` → `text-brand-ink`.
- `text-purple-*` → `text-brand`. `border-purple-*`, `focus:border-purple-*`, `ring-purple-*` → `border-brand` 등. `accent-purple-500` → `accent-brand`.
- `bg-purple-*/15~25` 옅은 배경 → `bg-brand/15`.
- `tag-manager.tsx`의 `rgb(168 85 247 / x)` → `rgb(242 179 61 / x)`.
- `text-red-400` → `text-red-300`.
- `reels/[id]/page.tsx:181`의 `text-gray-600` → `text-gray-500`.

- [ ] **Step 1: 실패하는 테스트 추가** — `palette.test.ts`에 `src` 아래 `.tsx`/`.ts`(목업 제외)를 읽어 확인:
  - `/purple|violet/` 없음
  - `/text-red-400/` 없음
  - `bg-brand`가 있는 className 문자열에 `text-white` 없음
- [ ] **Step 2: 실행해 실패 확인** — FAIL (보라 남음).
- [ ] **Step 3: 규칙대로 바꾸기**
- [ ] **Step 4: 테스트 통과, `npm run lint`, `npm run build` 통과**
- [ ] **Step 5: 커밋** — `feat: 보라 포인트를 메리골드 brand 색으로 교체`

### Task 4: 직접 적은 색(관리자 차트) 바꾸기

**Files:**
- Modify: `src/app/admin/members/member-charts.tsx`, `src/app/admin/members/withdrawals/withdrawal-chart.tsx`
- Modify: `src/lib/palette.test.ts`

- [ ] **Step 1: 실패하는 테스트 추가** — `src`에 옛 Tailwind 회색·보라 hex(`#1f2937`, `#374151`, `#9ca3af`, `#d1d5db`, `#a78bfa`, `#7c3aed`)가 없음.
- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 차트 색 교체** — 격자·테두리 `#34574A`, 축 글자 `#9AAFA2`, 툴팁 배경 `#284539`, 툴팁 글자 `#DCE6DC`, 주 선 `#F2B33D`. 여러 선은 `#F2B33D`, `#DCE6DC`, `#5E8C77`, `#B4C4B8`와 오류 의미의 빨강(`#fca5a5`) 안에서 서로 구분되게.
- [ ] **Step 4: 테스트, lint, build 통과**
- [ ] **Step 5: 커밋** — `feat: 관리자 차트 색을 로고 색으로 교체`

### Task 5: 모든 페이지 화면 확인

- [ ] **Step 1:** 데모 모드 서버(포트 3100)에서 메인, 상세, 추가, 수정, 분류 관리, 태그 관리, 보관함, 설정, 개인정보, 로그인, 회원가입, 비밀번호 찾기, 관리자 화면을 헤드리스 Chrome으로 찍는다.
- [ ] **Step 2:** 보라가 남았거나 읽기 어려운 글자, 안 보이는 버튼이 있으면 고치고 다시 찍는다.
- [ ] **Step 3:** 고친 내용이 있으면 테스트, lint, build 통과 후 커밋 — `fix: 화면 확인에서 찾은 색 문제 수정`
- [ ] **Step 4:** 사용자에게 화면 사진과 함께 직접 확인을 요청한다.
