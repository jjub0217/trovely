import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// 화면 색은 globals.css의 @theme에서 정한다. 여기서는 그 값을 읽어 글자 대비가 접근성 기준(4.5:1)을 넘는지 확인한다.
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function token(name: string): string {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(m, `globals.css에 --color-${name} 값이 없다`);
  return m[1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test("앱 바탕(gray-900)은 로고 바탕과 같은 소나무색이다", () => {
  assert.equal(token("gray-900").toUpperCase(), "#1F3A32");
});

test("포인트 색은 메리골드, 포인트 위 글자는 소나무색이다", () => {
  assert.equal(token("brand").toUpperCase(), "#F2B33D");
  assert.equal(token("brand-ink").toUpperCase(), "#1F3A32");
});

const pairs: [string, string, number][] = [
  ["gray-100", "gray-900", 9],
  ["gray-400", "gray-900", 4.5],
  ["gray-500", "gray-900", 4.5],
  ["gray-500", "gray-800", 4.5],
  ["brand-ink", "brand", 4.5],
  ["brand", "gray-900", 4.5],
];

for (const [fg, bg, min] of pairs) {
  test(`${fg} 글자는 ${bg} 바탕에서 대비 ${min}:1 이상이다`, () => {
    const ratio = contrast(token(fg), token(bg));
    assert.ok(ratio >= min, `${fg}/${bg} 대비 ${ratio.toFixed(2)}:1`);
  });
}

// 화면 코드 전체를 읽어 옛 보라색과 대비가 부족한 색이 남지 않았는지 확인한다.
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "mocks" ? [] : sourceFiles(p);
    return /\.(tsx|ts)$/.test(e.name) && !e.name.endsWith(".test.ts") ? [p] : [];
  });
}
const sources = sourceFiles(join(process.cwd(), "src")).map((p) => ({ p, text: readFileSync(p, "utf8") }));

function findAll(re: RegExp): string[] {
  return sources.flatMap(({ p, text }) =>
    text.split("\n").flatMap((line, i) => (re.test(line) ? [`${p}:${i + 1}`] : [])),
  );
}

test("옛 보라색 클래스가 남아 있지 않다", () => {
  assert.deepEqual(findAll(/purple|violet/), []);
});

test("대비가 부족한 text-red-400 오류 글자가 남아 있지 않다", () => {
  assert.deepEqual(findAll(/text-red-400/), []);
});

test("메리골드(bg-brand) 위에 흰 글자를 쓰지 않는다", () => {
  assert.deepEqual(findAll(/bg-brand(?![-/])[^"`]*text-white|text-white[^"`]*bg-brand(?![-/])/), []);
});

// 옅은 메리골드 배경(bg-brand/10) 위의 메리골드 글자는 카드 면(gray-800) 위에서도 4.5:1을 넘는다. /15 이상은 4.5:1 아래로 떨어진다.
test("옅은 메리골드 배경은 bg-brand/10만 쓴다", () => {
  assert.deepEqual(findAll(/(?<!hover:)bg-brand\/(?!10\b)\d+/), []);
});

// Tailwind 클래스가 아니라 직접 적은 색(차트 등)은 회색 단계를 바꿔도 따라 바뀌지 않으므로 따로 확인한다.
test("옛 회색, 보라 색 값을 직접 적은 곳이 없다", () => {
  assert.deepEqual(findAll(/#(1f2937|374151|9ca3af|d1d5db|a78bfa|7c3aed)\b/i), []);
});

// 초록은 "통과·성공" 뜻으로만 남긴다. 다녀옴 별은 메리골드, 태그는 세이지 계열을 쓴다.
test("다녀옴 별과 태그 칩은 초록을 쓰지 않는다", () => {
  const files = /reel-card\.tsx|detail-visited-toggle\.tsx|tag-input\.tsx|reels\/\[id\]\/page\.tsx/;
  const hits = findAll(/green-/).filter((hit) => files.test(hit));
  assert.deepEqual(hits, []);
});

// 빨간 버튼은 한 단계 짙은 red-700(흰 글자 대비 약 6.4:1)으로 통일한다. red-600은 소나무 바탕에서 너무 튀고 대비도 4.77:1로 빠듯하다.
test("꽉 찬 빨간 버튼은 red-600 대신 red-700을 쓴다", () => {
  assert.deepEqual(findAll(/bg-red-600(?![\d/])/), []);
});

// 빨간 버튼은 글자색을 정하지 않으면 body의 세이지 글자를 물려받아 대비가 떨어진다.
test("빨간 버튼(bg-red-700)은 흰 글자를 쓴다", () => {
  const hits = findAll(/(?<!hover:)bg-red-700(?![\d/])/).filter((hit) => {
    const [file, line] = [hit.slice(0, hit.lastIndexOf(":")), Number(hit.slice(hit.lastIndexOf(":") + 1))];
    return !/text-white/.test(readFileSync(file, "utf8").split("\n")[line - 1]);
  });
  assert.deepEqual(hits, []);
});

// 입력칸은 바탕과 구분되도록 한 단계 밝은 field 색(#314A40)으로 통일한다. 그 위 안내 글자는 gray-400(5.3:1)을 써야 4.5:1을 넘는다.
test("입력칸 바탕은 field 색이고 안내 글자는 gray-400이다", () => {
  assert.equal(token("field").toUpperCase(), "#314A40");
  assert.ok(contrast(token("gray-400"), token("field")) >= 4.5);
  const userFiles = sources.filter(({ p }) => !p.includes("/admin/"));
  const bad = userFiles.flatMap(({ p, text }) =>
    // 요소 하나를 다음 "/>"까지 읽는다(속성 안의 화살표 함수 "=>" 때문에 ">"로 끊으면 안 된다)
    [...text.matchAll(/<(input|textarea)\b[\s\S]*?\/>/g)]
      .map(([el]) => el)
      .filter((el) => !/type="(radio|file|checkbox)"/.test(el))
      .filter((el) => /bg-gray-[78]00(?![\d/])|placeholder-gray-500/.test(el))
      .map(() => p),
  );
  assert.deepEqual(bad, []);
});
