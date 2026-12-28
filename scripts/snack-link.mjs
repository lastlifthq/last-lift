// Rewrites the "Open it on your phone" link in the README so it lists every app file.
// Run with `npm run link` after adding, renaming or removing a file.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const RAW = 'https://raw.githubusercontent.com/lastlifthq/last-lift/main/';
const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
const extra = Object.keys(dependencies).filter((name) => !['expo', 'react', 'react-native'].includes(name));
const files = execFileSync('git', ['ls-files', 'App.tsx', 'src'], { encoding: 'utf8' }).trim().split('\n');
const list = Object.fromEntries(files.map((file) => [file, { type: 'CODE', url: RAW + file }]));
const sdk = dependencies.expo.match(/\d+/)[0];
const link = `https://snack.expo.dev/?name=Last%20Lift&platform=mydevice&sdkVersion=${sdk}.0.0&hideQueryParams=true`
  + `&dependencies=${extra.join(',')}&files=${encodeURIComponent(JSON.stringify(list))}`;

const readme = readFileSync('README.md', 'utf8');
const next = readme.replace(/\[Open Last Lift in Snack\]\([^)]*\)/, () => `[Open Last Lift in Snack](${link})`);
if (!next.includes(link)) throw new Error('The README has no "Open Last Lift in Snack" link to update.');
writeFileSync('README.md', next);
