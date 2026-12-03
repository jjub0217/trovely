import sharp from "sharp";
import path from "node:path";

// 링크 공유 미리보기 이미지(1200x630). 소나무색 바탕에 앱 아이콘과 텍스트 로고를 나란히 놓는다.
// 두 로고 파일은 그림과 색을 바꾸지 않고 그대로 쓴다.
const WIDTH = 1200;
const HEIGHT = 630;
const PINE = "#1F3A32";
const ICON_SIZE = 340;
const LOGO_WIDTH = 760;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 309) / 701);
const GAP = -70; // 텍스트 로고 SVG 안쪽 왼쪽 여백만큼 당겨 붙인다

async function main() {
  const icon = await sharp(path.join("public", "app-icon.svg"), { density: 300 })
    .resize(ICON_SIZE, ICON_SIZE)
    .png()
    .toBuffer();
  const logo = await sharp(path.join("public", "logo.svg"), { density: 300 })
    .resize(LOGO_WIDTH, LOGO_HEIGHT)
    .png()
    .toBuffer();

  const contentWidth = ICON_SIZE + GAP + LOGO_WIDTH;
  const left = Math.round((WIDTH - contentWidth) / 2);

  await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: PINE } })
    .composite([
      { input: icon, left, top: Math.round((HEIGHT - ICON_SIZE) / 2) },
      { input: logo, left: left + ICON_SIZE + GAP, top: Math.round((HEIGHT - LOGO_HEIGHT) / 2) },
    ])
    .png()
    .toFile(path.join("public", "og-image.png"));
  console.log("✓ og-image.png (1200x630)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
