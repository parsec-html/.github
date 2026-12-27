// The org profile names Parsec's latest release on its "Install it" line.
// This sets that line to a version, or with --check, fails when it isn't
// the latest release, so the page can't quietly fall behind one.
//
//   node scripts/profile-version.mjs 0.4.0          set the line
//   node scripts/profile-version.mjs --check 0.4.0  fail if it says otherwise
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LINE = /(\*\*Install it\*\*: )(\d+\.\d+\.\d+)( is out\.)/;

/** The version the README's Install line names, or an error if it has none. */
export function current(readme) {
  const found = readme.match(LINE);
  if (!found) throw new Error('profile/README.md has no "**Install it**: X.Y.Z is out." line');
  return found[2];
}

/** The README with its Install line naming `version`. */
export function withVersion(readme, version) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`"${version}" isn't a version like 0.4.0`);
  current(readme);
  return readme.replace(LINE, `$1${version}$3`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const version = args.find((a) => !a.startsWith('--'))?.replace(/^v/, '');
  if (!version) {
    console.error('usage: node scripts/profile-version.mjs [--check] VERSION');
    process.exit(2);
  }
  const path = fileURLToPath(new URL('../profile/README.md', import.meta.url));
  const readme = readFileSync(path, 'utf8');
  try {
    if (args.includes('--check')) {
      const says = current(readme);
      if (says !== version) {
        console.error(`profile/README.md says ${says} is out; the latest release is ${version}`);
        process.exit(1);
      }
      console.log(`ok: profile/README.md names ${version}`);
    } else {
      writeFileSync(path, withVersion(readme, version));
      console.log(`profile/README.md now names ${version}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
