#!/usr/bin/env node
/**
 * Конвертация иллюстративных SVG-плейтов public/media/*.svg в растровые
 * WebP-обложки public/media/photos/<name>.webp (1280×853, npm run photos).
 *
 * Нужна для next/image: SVG нельзя оптимизировать, а WebP 640/1280 даёт
 * лёгкую сетку галереи и резкий кадр в лайтбоксе без внешних сервисов.
 * Перезапускать после замены плейтов/добавления реальных фото.
 */
import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const srcDir = join(root, "public", "media");
const outDir = join(srcDir, "photos");

const WIDTH = 1280;
const HEIGHT = 853;

async function main() {
  await mkdir(outDir, { recursive: true });
  const files = (await readdir(srcDir)).filter((f) => f.endsWith(".svg"));
  let count = 0;
  for (const file of files) {
    const name = basename(file, ".svg");
    const out = join(outDir, `${name}.webp`);
    const info = await sharp(join(srcDir, file), { density: 144 })
      .resize(WIDTH, HEIGHT, { fit: "cover" })
      .webp({ quality: 78, effort: 4 })
      .toFile(out);
    count += 1;
    process.stdout.write(`  ${name}.webp ${(info.size / 1024).toFixed(1)} KB\n`);
  }
  // LCP-кадр героя (используется в Hero.tsx с priority)
  const hero = await sharp(join(srcDir, "hero-track.svg"), { density: 144 })
    .resize(1600, 1100, { fit: "cover" })
    .webp({ quality: 80, effort: 4 })
    .toFile(join(srcDir, "hero-track.webp"));
  process.stdout.write(`  hero-track.webp ${(hero.size / 1024).toFixed(1)} KB\n`);
  console.log(`✓ Photos: ${count} WebP → public/media/photos/ + hero-track.webp`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
