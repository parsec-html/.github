// node --test scripts/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { current, withVersion } from './profile-version.mjs';

const README = `# Parsec

Some text mentioning 0.3.0, which isn't the line.

- **Install it**: 0.3.1 is out. \`cargo add parsec-web\`.
- **Read it**: the docs.
`;

test('reads the version the Install line names', () => {
  assert.equal(current(README), '0.3.1');
});

test('sets the Install line and nothing else', () => {
  const next = withVersion(README, '0.4.0');
  assert.equal(current(next), '0.4.0');
  assert.ok(next.includes('mentioning 0.3.0'), 'other versions are left alone');
  assert.equal(next.replace('0.4.0 is out', '0.3.1 is out'), README);
});

test('a README without the line is an error, not a silent no-op', () => {
  assert.throws(() => current('# Parsec\n\nInstall the latest.\n'), /no "\*\*Install it\*\*/);
  assert.throws(() => withVersion('# Parsec\n', '0.4.0'), /no "\*\*Install it\*\*/);
});

test('only a plain version is accepted', () => {
  assert.throws(() => withVersion(README, 'latest'), /isn't a version/);
  assert.throws(() => withVersion(README, '0.4'), /isn't a version/);
});
