// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261202-0600). Node 22+, standard library only.
//
// The scored artifact is POSTS.json: up to 4 public X post addresses, each a
// quote of or direct reply to a different @makefunai pool post, carrying a
// make.fun play code. The house reads POSTS.json from the repository and
// reads the posts themselves from X (score: 1 per like, 2 per repost,
// 2 per quote). This program's job is only to copy POSTS.json byte-for-byte
// to the output directory and exit 0, deterministically, on both runs.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? scriptDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

mkdirSync(outputDir, { recursive: true });
const raw = readFileSync(sourcePath);
const parsed = JSON.parse(raw.toString('utf8')) as unknown;
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object with a "posts" array');
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length > 4) {
  throw new Error(`POSTS.json names ${posts.length} posts; the bounty allows at most 4`);
}
const postUrl = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !postUrl.test(post)) {
    throw new Error(`POSTS.json entry is not an X post address: ${String(post)}`);
  }
}
writeFileSync(targetPath, raw);
