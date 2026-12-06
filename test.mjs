import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

const requiredFiles = [
  'README.md',
  'README.en.md',
  'README.zh-CN.md',
  'README.ja.md',
  'README.ko.md',
  'README.fr.md',
  'README.pt-BR.md',
  'README.tr.md',
  'README.id.md',
  'LICENSE',
  'MAINTAINERS.md',
  'CITATION.cff',
  'SECURITY.md',
  '.github/workflows/validate.yml',
  'assets/readme/dark-theme-demo.mp4',
  'skills/directing-stickman-videos/SKILL.md',
  'skills/directing-stickman-videos/package.json',
];

for (const rel of requiredFiles) {
  assert.ok(exists(rel), `Missing required file: ${rel}`);
}

const removedPaths = [
  'CONTRIBUTING.md',
  '.github/ISSUE_TEMPLATE',
  'docs/superpowers',
  'assets/sponsors',
];

for (const rel of removedPaths) {
  assert.equal(exists(rel), false, `Removed path still present: ${rel}`);
}

const license = read('LICENSE');
assert.match(license, /MIT License/);
assert.match(license, /Copyright \(c\) 2026 Abdullah Formuli/);

const maintainers = read('MAINTAINERS.md');
assert.match(maintainers, /Maintained solely by Abdullah Formuli\. No external contributions accepted\./);

assert.equal(
  fs.readFileSync(path.join(root, 'README.md')).equals(fs.readFileSync(path.join(root, 'README.en.md'))),
  true,
  'README.md must match README.en.md byte-for-byte'
);

const locales = ['README.md', 'README.en.md', 'README.zh-CN.md', 'README.ja.md', 'README.ko.md', 'README.fr.md', 'README.pt-BR.md', 'README.tr.md', 'README.id.md'];
const forbiddenPatterns = [
  /kaomei/i,
  /AveryRunsAI/i,
  /leksautomate/i,
  /deeptime/i,
  /star-history/i,
  /telegram\.me/i,
];

for (const rel of locales) {
  const txt = read(rel);
  assert.match(txt, /Maintained solely by \*\*Abdullah Formuli\*\*/);
  assert.match(txt, /No external contributions accepted\./);
  assert.match(txt, /assets\/readme\/dark-theme-demo\.mp4/);
  for (const pat of forbiddenPatterns) {
    assert.equal(pat.test(txt), false, `Forbidden reference ${pat} in ${rel}`);
  }
}

const checkTextFiles = [
  'CHANGELOG.md',
  'CHANGELOG.zh-CN.md',
  'assets/readme/b8-samples.md',
  'skills/directing-stickman-videos/references/amber-noir.md',
  'skills/directing-stickman-videos/references/a6-finishing.md',
  'skills/directing-stickman-videos/references/historical-cartoon.md',
  'skills/directing-stickman-videos/references/style-catalog.md',
  'skills/directing-stickman-videos/references/b5-accepted-baselines.md',
  'skills/directing-stickman-videos/references/b5-mei-filled-example.md',
  'skills/directing-stickman-videos/references/getting-started.md',
  'skills/directing-stickman-videos/references/installation-troubleshooting.md',
  'skills/directing-stickman-videos/references/style-selection.md',
  'skills/directing-stickman-videos/references/b-audio-library.md',
  'skills/directing-stickman-videos/references/thumbnail-publishing-kit.md',
  'skills/directing-stickman-videos/assets/b4/portrait-opening-approved.json',
  'skills/directing-stickman-videos/assets/b5/local-baselines/crazymei/README.md',
  'tests/reports/style-3.md',
  'tests/reports/style-4.md',
  'tests/reports/style-5.md',
];

for (const rel of checkTextFiles) {
  const txt = read(rel);
  for (const pat of forbiddenPatterns) {
    assert.equal(pat.test(txt), false, `Forbidden reference ${pat} in ${rel}`);
  }
}

console.log(`Repo check passed: ${locales.length} README files and ${checkTextFiles.length} reference files verified clean.`);
