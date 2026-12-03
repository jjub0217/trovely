import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
