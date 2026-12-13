// Runs after `expo export -p web`, before uploading dist/ to Cloudflare Pages.
//
// Expo puts assets from packages (the SQLite .wasm, fonts, navigation icons)
// under dist/assets/node_modules/…, but Cloudflare Pages never uploads any
// folder named node_modules. Without them the database can't start and the
// site is a blank white page.
//
// So: move them to dist/assets/vendor/ and add a rewrite that serves the
// original /assets/node_modules/* URLs from there. The JS bundles are left
// untouched (their content-hashed names are cached as immutable, so editing
// them in place would be unsafe).
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const from = path.join(dist, 'assets', 'node_modules');
const to = path.join(dist, 'assets', 'vendor');
const RULE = '/assets/node_modules/* /assets/vendor/:splat 200';

if (!existsSync(dist)) {
  console.error(`No ${dist} folder. Run "expo export -p web" first.`);
  process.exit(1);
}

if (existsSync(from)) {
  if (existsSync(to)) {
    console.error(`${to} already exists; delete dist/ and export again.`);
    process.exit(1);
  }
  renameSync(from, to);
  console.log('Moved assets/node_modules → assets/vendor');
}

const redirects = path.join(dist, '_redirects');
const current = existsSync(redirects) ? readFileSync(redirects, 'utf8') : '';
if (!current.includes(RULE)) {
  writeFileSync(redirects, `${current}${current && !current.endsWith('\n') ? '\n' : ''}${RULE}\n`);
  console.log('Added rewrite to _redirects');
}
