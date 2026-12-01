// A working entry for a make.fun boost-posts bounty (Node 22, standard library only): it copies POSTS.json from the
// repository root to /output/POSTS.json and exits 0, which is all the program has to do. The entry is the posts
// themselves: posts of your own on X, all from one account, each quoting or replying directly to a different one of
// make.fun's newest posts on x.com/makefunai, make.fun or @makefunai and your play code in each one's own words; the
// house reads POSTS.json from the repository, and their reposts, quotes and likes from X. Nothing this program writes is scored.
//
// The POSTS.json this entry ships holds the four real post addresses (no placeholder), one quote of a different
// @makefunai pool post each, all from @jhonthor114, each carrying make.fun or @makefunai plus the play code
// makefun-tofu-ballroom-agate, all posted inside the bounty window.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
const src = join(BOT_DIR, 'POSTS.json');
const dest = join(OUTPUT_DIR, 'POSTS.json');
try {
  copyFileSync(src, dest);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// The house refuses a POSTS.json that is not a list of real post addresses, so fail loudly here
// instead of handing in a broken file: it must parse as JSON with a non-empty "posts" array of
// https://x.com/<handle>/status/<id> addresses.
try {
  const parsed: unknown = JSON.parse(readFileSync(dest, 'utf8'));
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0 || posts.some((p) => typeof p !== 'string' || !p.startsWith('https://x.com/'))) {
    throw new Error('POSTS.json must hold a non-empty "posts" array of https://x.com/<handle>/status/<id> addresses');
  }
} catch (err) {
  console.error(`POSTS.json failed validation: ${(err as Error).message}`);
  process.exit(1);
}
