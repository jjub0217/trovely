import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 미들웨어(로그인 검사)가 어떤 주소에 적용되는지는 config.matcher 정규식이 정한다.
// 로그인하지 않은 사람에게도 보여야 하는 정적 이미지가 검사에 걸리면 로그인 화면으로 돌려보내져 이미지가 깨진다.
const source = readFileSync(join(process.cwd(), "src/middleware.ts"), "utf8");
const pattern = source.match(/matcher:\s*\[\s*"([^"]+)"/)![1].replace(/\\\\/g, "\\");
const matcher = new RegExp(`^${pattern}$`);

for (const path of ["/logo.svg", "/app-icon.svg", "/og-image.png", "/icon-192.png"]) {
  test(`${path}는 로그인 검사 없이 열린다`, () => {
    assert.equal(matcher.test(path), false);
  });
}

for (const path of ["/", "/reels/new", "/categories"]) {
  test(`${path}는 로그인 검사를 거친다`, () => {
    assert.equal(matcher.test(path), true);
  });
}
