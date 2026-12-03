import { test } from "node:test";
import assert from "node:assert/strict";
import { cardMeta } from "./card-meta";

test("카테고리가 없으면 미분류로 표시한다", () => {
  assert.deepEqual(cardMeta([], ["사우나"]), { categoryText: "미분류", uncategorized: true, tagText: "#사우나" });
});

test("카테고리가 여러 개면 공백으로 잇는다", () => {
  assert.deepEqual(cardMeta(["맛집", "여행"], []), { categoryText: "맛집 여행", uncategorized: false, tagText: "" });
});

test("태그는 #을 붙여 공백으로 잇는다", () => {
  assert.equal(cardMeta(["데이트"], ["파주", "사우나", "노천탕"]).tagText, "#파주 #사우나 #노천탕");
});
