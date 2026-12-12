import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildDossier, DOSSIER_MAX_BYTES } from "./vendor/makefun-game.ts";

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const source = import.meta.dirname;
const frames = readdirSync(resolve(source, "screenshots"));
if (frames.length < 3 || frames.length > 4) throw Error("Expected three or four browser captures");
mkdirSync(destination, { recursive: true });
for (const folder of ["game", "screenshots"]) {
  cpSync(resolve(source, folder), resolve(destination, folder), { recursive: true });
}
const submission = buildDossier(destination, {
  screenshots: { max_bytes: 256 * 1024, max: 4 },
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
  game_max_files: 993,
  text_max_bytes: 160 * 1024,
});
if (Buffer.byteLength(submission) > DOSSIER_MAX_BYTES) throw Error("Dossier too large");
writeFileSync(resolve(destination, "dossier.json"), submission);
