/** 카드 첫 줄에 보여 줄 카테고리·태그 글자. 카테고리가 없으면 메인 화면의 "미분류" 버튼과 같은 이름을 쓴다. */
export function cardMeta(
  categories: string[],
  tags: string[],
): { categoryText: string; uncategorized: boolean; tagText: string } {
  const uncategorized = categories.length === 0;
  return {
    categoryText: uncategorized ? "미분류" : categories.join(" "),
    uncategorized,
    tagText: tags.map((tag) => `#${tag}`).join(" "),
  };
}
