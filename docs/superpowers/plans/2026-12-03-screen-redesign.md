# 메인 카드와 다른 화면 모양 바꾸기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 사용자와 합의한 예시 화면대로 메인 카드, 상세, 추가·수정, 카테고리·태그 관리, 기록 보기, 옆 메뉴, 물어보기 화면의 모양을 바꾼다.

**Architecture:** 기능과 데이터 흐름은 그대로 두고 화면 코드(className, 배치, 아이콘)만 바꾼다. 새 데이터는 카테고리별 콘텐츠 개수 하나뿐이며, 화면에 쓰는 기존 `getCategories()`는 그대로 두고 관리 화면 전용 함수를 추가한다. 카드의 "미분류" 규칙은 순수 함수로 빼서 테스트한다.

**Tech Stack:** Next.js 16, Tailwind v4, lucide-react, `tsx --test`

**Spec:** `docs/superpowers/specs/2026-12-03-logo-palette-design.md` (추가 합의 절), 예시 화면 https://claude.ai/artifact/EjkDWZrXcN8wra861Y4pTp , https://claude.ai/artifact/CPZSeUac2h2n8Pdxa3vztg

## Global Constraints

- 강조색 메리골드(`brand`)는 주 버튼, 선택 표시, 다녀옴 별, 링크에만 쓴다.
- 빨간색은 삭제 확인 창의 마지막 삭제 버튼, 오류 글자, 회원탈퇴에만 쓴다.
- 영어 대문자 소제목(`uppercase tracking-wider`)을 쓰지 않는다.
- 아이콘만 있는 버튼에는 `aria-label`을 붙이고, 누르는 영역은 40px 이상.
- 기능(링크 주소, 서버 함수 호출, 상태 변화)은 바꾸지 않는다.

## Review Focus

- 카드: 카테고리 없는 카드가 "미분류"로 보이는지, 태그가 많으면 두 줄에서 잘리는지, 별 버튼을 눌러도 상세로 이동하지 않는지.
- 상세: 후기 없음 상자 전체가 링크이고 `aria-label`이 짧은지, 수정 링크의 `back` 값이 유지되는지.
- 관리 목록: 수정 중인 줄의 입력칸과 저장·취소 버튼이 그대로 동작하는지.
- 옆 메뉴: 회원탈퇴 확인 단계가 그대로 동작하는지.
- 데모 모드와 실제 모드 모두에서 카테고리 개수 함수가 동작하는지.

---

### Task 1: 카드 글자 규칙 함수와 메인 카드

- Create: `src/lib/card-meta.ts` — `cardMeta(categories: string[], tags: string[]): { categoryText: string; uncategorized: boolean; tagText: string }`
- Test: `src/lib/card-meta.test.ts` — 카테고리 없으면 `{categoryText: "미분류", uncategorized: true}`, 여러 개면 공백으로 이음, 태그는 `#` 붙여 공백으로 이음, 태그 없으면 빈 문자열.
- Modify: `src/components/reel-card.tsx` — 카드 상자 제거, 4:3 썸네일, 별 버튼 유지, 출처 배지·재생 표시 제거, 첫 줄 카테고리+태그(두 줄, `break-keep`), 오른쪽 출처 아이콘(`Instagram`/`Youtube`, `aria-label`), 메모 작은 흐린 글자 두 줄, "태그 추가" 안내 제거.
- Modify: `src/components/reel-grid.tsx` — 카드 사이 간격 `gap-x-3 gap-y-5`.
- 확인: 테스트, lint, build. 커밋 `feat: 메인 카드 모양 변경`.

### Task 2: 콘텐츠 상세

- Modify: `src/app/(main)/reels/[id]/page.tsx` — 소제목을 작은 한글로, 인스타그램/유튜브 보기 버튼을 출처 아이콘이 있는 테두리 버튼으로, 칩 색 정리, 후기 없음 상자 전체를 `Link`(aria-label "후기 작성하러 가기") + 오른쪽 화살표, 내용 끝에 수정하기·삭제 같은 너비, 날짜 가운데.
- Modify: `src/app/(main)/reels/[id]/detail-actions.tsx` — 맨 위 대신 내용 끝 배치용 모양(수정하기 테두리, 삭제 흐린 버튼).
- Modify: `src/components/delete-dialog.tsx` — 취소 흐린 버튼, 삭제 빨강(현재 `bg-red-600 text-white` 유지).
- 확인 후 커밋 `feat: 상세 화면 모양 변경`.

### Task 3: 추가·수정 화면

- Modify: `src/components/reel-form.tsx`, `category-select.tsx`, `tag-input.tsx` — 소제목 작은 한글, "콘텐츠 URL" → "콘텐츠 주소", 메모·후기 안내 문구를 예시대로, 카테고리 칩(선택만 메리골드, 새 카테고리 점선), 저장 버튼 두 개(주 버튼/테두리).
- 커밋 `feat: 추가·수정 화면 모양 변경`.

### Task 4: 카테고리·태그 관리

- Modify: `src/lib/actions.ts` — `getCategoriesWithCount(): Promise<{ id: string; name: string; reelCount: number }[]>` 추가(데모는 `getMockCategoriesWithCount`).
- Modify: `src/lib/mocks/portal.ts` — `getMockCategoriesWithCount()`.
- Modify: `categories/page.tsx`, `category-manager.tsx`, `tags/page.tsx`, `tag-manager.tsx` — 머리 줄(뒤로 아이콘 + 제목), 얇은 구분선 목록, 개수, 연필·휴지통 아이콘 버튼(aria-label "{이름} 수정/삭제").
- 커밋 `feat: 카테고리·태그 관리 화면 모양 변경`.

### Task 5: 기록 보기, 옆 메뉴, 물어보기

- Modify: `archive-tabs.tsx` — 한 덩어리 전환 버튼.
- Modify: `sidebar.tsx` — 항목 아이콘, 계정 정보, 로그아웃·회원탈퇴 아래로, 회원탈퇴 빨간 글자.
- Modify: `ask-shell.tsx` — 추천 질문 흐린 칩, 보내기 버튼만 메리골드(현재 추천 질문 기능이 있으면 모양만, 없으면 추가하지 않음).
- 커밋 `feat: 기록 보기·옆 메뉴·물어보기 모양 변경`.

### Task 6: 화면 확인

- 데모 서버에서 모든 화면을 찍어 예시 화면과 비교, 문제 수정, 전체 테스트·lint·build, 커밋.
