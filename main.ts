// Innocent, Obviously — a wordless cat crime scene.
//
// Composition notes (the gag, staged left to right):
//   1. A cracked terracotta flowerpot lies on its side, soil and roots
//      spilled across the rug, leaves splayed like evidence markers.
//   2. A trail of muddy paw prints walks away from the wreckage.
//   3. At the end of the trail sits a fluffy orange tabby, chest out,
//      chin lifted, one paw daintily raised, wearing the half-lidded
//      innocent stare of a cat that did absolutely nothing — with a
//      muddy paw print stamped on its own cheek.
// No caption, lettering or speech bubble: the contrast carries it.
//
// The finished illustration ships as entry.png next to this file.
// This program validates those bytes and copies them, unchanged, to
// the output path the harness reads. Standard library only, no
// network, no image libraries, deterministic on every run.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const MAX_BYTES = 1_048_576; // the gate's 1 MiB cap

function locateArtwork(): string {
  const moduleDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(moduleDir, "entry.png"),
    resolve(process.cwd(), "entry.png"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(`entry.png not found; looked in: ${candidates.join(", ")}`);
}

function checkPng(bytes: Buffer): void {
  if (bytes.length === 0) throw new Error("entry.png is empty");
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) {
      throw new Error("entry.png does not start with a PNG signature");
    }
  }
  // IHDR width/height sit at fixed offsets in a well-formed PNG.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`entry.png is ${width}x${height}, over 1024x1024`);
  }
}

function main(): void {
  const artwork = locateArtwork();
  const bytes = readFileSync(artwork);
  checkPng(bytes);
  const destination = process.argv[2] ?? "/output/entry.png";
  mkdirSync(dirname(resolve(destination)), { recursive: true });
  writeFileSync(destination, bytes);
  console.log(`entry.png (${bytes.length} bytes) -> ${destination}`);
}

main();
