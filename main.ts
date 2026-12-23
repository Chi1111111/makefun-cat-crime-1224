import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "cat-crime.jpg");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const fallbackDir = resolve("./output");

function prepareOutputDir(): string {
  try {
    mkdirSync(outputDir, { recursive: true });
    return outputDir;
  } catch {
    mkdirSync(fallbackDir, { recursive: true });
    return fallbackDir;
  }
}

if (!existsSync(source)) {
  throw new Error(`Missing source image: ${source}`);
}

const sourceSize = statSync(source).size;
if (sourceSize < 10_000) {
  throw new Error(`Source image looks too small: ${sourceSize} bytes`);
}
const header = readFileSync(source).subarray(0, 3);
if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) {
  throw new Error("Source image is not a JPEG (bad magic bytes)");
}

const targetDir = prepareOutputDir();
const target = join(targetDir, "cat-crime.jpg");
copyFileSync(source, target);

const writtenSize = statSync(target).size;
if (writtenSize !== sourceSize) {
  throw new Error(`Copy size mismatch: source ${sourceSize}, written ${writtenSize}`);
}

console.log("Cat crime scene: wordless comedy, no statement taken.");
console.log(`Wrote ${target} (${writtenSize} bytes, 1024x1024 JPEG).`);
console.log("Evidence: one proud cat, one overturned flowerpot, paw prints in the soil.");
