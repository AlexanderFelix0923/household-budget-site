// Hearthside Budget — entrypoint for the make.fun household-budget bounty.
//
// The site itself lives in app/ as plain static files (no build step, no
// network). This program hands it in: it copies app/ and screenshots/ into
// the output directory and writes dossier.json with the vendored make.fun
// library, exactly the summary the grader and the judge read. It runs on
// Node 22 with the standard library only, does no network access, and is
// deterministic: two runs over the same repository write the same bytes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site exactly as shipped; the grader serves app/ from its root.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

// Screenshots are part of the hand-in (3 or 4 real renders of the site).
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier must be byte for byte what the scorer's own copy of the
// library writes, so the caps below mirror the gate: at most 4 screenshots
// of 256 KiB, at most 993 files and 16 MiB under app/, 160 KiB of source
// text in the dossier.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
