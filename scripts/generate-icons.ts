import sharp from "sharp";
import { readFileSync } from "node:fs";
import path from "node:path";

// 앱 아이콘 원본(모서리가 둥근 SVG). 그림과 색은 이 파일을 그대로 쓴다.
const SOURCE_PATH = path.join("public", "app-icon.svg");
const OUTPUT_DIR = "public";

const rounded = readFileSync(SOURCE_PATH);
// 아이폰·안드로이드 홈 화면은 아이콘 모서리를 스스로 깎는다.
// 둥근 모서리 바깥의 투명한 부분이 검게 보이지 않도록, 홈 화면용은 모서리 없는 정사각형으로 만든다.
const square = Buffer.from(rounded.toString("utf8").replace(/rx="\d+"/, 'rx="0"'));

const TARGETS: Array<{ name: string; size: number; source: Buffer }> = [
  { name: "icon-32.png", size: 32, source: rounded },
  { name: "icon-192.png", size: 192, source: square },
  { name: "icon-512.png", size: 512, source: square },
  { name: "apple-touch-icon.png", size: 180, source: square },
];

async function main() {
  for (const { name, size, source } of TARGETS) {
    const outPath = path.join(OUTPUT_DIR, name);
    await sharp(source, { density: 300 }).resize(size, size).png().toFile(outPath);
    console.log(`✓ ${name} (${size}x${size})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
