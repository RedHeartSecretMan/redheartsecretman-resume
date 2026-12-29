import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(__dirname, '..')
const repoDir = path.resolve(webDir, '..')

const read = (rel) => fs.readFileSync(path.join(repoDir, rel), 'utf8')
const exists = (rel) => fs.existsSync(path.join(repoDir, rel))

test('release version matches VERSION, web/package.json, and CHANGELOG.md', () => {
  const version = read('VERSION').trim()
  assert.match(version, /^\d+\.\d+\.\d+$/, 'VERSION must be semver X.Y.Z')

  const pkg = JSON.parse(read('web/package.json'))
  assert.equal(pkg.version, version, 'web/package.json version must match VERSION')

  const changelog = read('CHANGELOG.md')
  assert.match(
    changelog,
    new RegExp(`^## ${version.replaceAll('.', '\\.')}\\b`, 'm'),
    `CHANGELOG.md must include heading for ${version}`,
  )

  const readmeEn = read('README.md')
  const readmeZh = read('README.zh-CN.md')
  assert.ok(readmeEn.includes(version), 'README.md must mention current version')
  assert.ok(readmeZh.includes(version), 'README.zh-CN.md must mention current version')
})

test('bilingual documentation, architecture guide, licences, and previews exist', () => {
  for (const rel of [
    'README.md',
    'README.zh-CN.md',
    'CHANGELOG.md',
    'VERSION',
    'LICENSE',
    'NOTICE',
    'docs/architecture.md',
    'docs/preview.jpg',
    'docs/preview-zh-CN.jpg',
  ]) {
    assert.ok(exists(rel), `Missing required repository file: ${rel}`)
  }

  assert.ok(!exists('README.en.md'), 'Legacy README.en.md should not coexist with README.md / README.zh-CN.md')
  assert.ok(!exists('DESIGN.md'), 'Working scratch DESIGN.md should not be shipped')
  assert.ok(!exists('PRODUCT.md'), 'Working scratch PRODUCT.md should not be shipped')
})

test('3D focus points match resume chapter entries in both languages', () => {
  const focusSrc = read('web/src/data/focusPoints.ts')
  const focusMatch = focusSrc.match(/FOCUS_POINTS\s*=\s*\[([^\]]+)\]/)
  assert.ok(focusMatch, 'FOCUS_POINTS array not found')
  const focusCount = focusMatch[1].match(/'focus-\d+'/g)?.length ?? 0
  assert.equal(focusCount, 5, 'Expected 5 focus points')

  const resumeSrc = read('web/src/ui/Resume.tsx')
  const romanMatches = resumeSrc.match(/roman:\s*'[IVX]+'/g) ?? []
  assert.equal(
    romanMatches.length,
    focusCount * 2,
    'ZH and EN resume entries must each match FOCUS_POINTS length',
  )
})

test('every work slug has a matching markdown file with no orphan work docs', () => {
  const worksSrc = read('web/src/data/works.ts')
  const slugs = new Set([...worksSrc.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]))
  assert.ok(slugs.size >= 10, `Expected at least 10 work slugs, found ${slugs.size}`)

  const mdFiles = fs
    .readdirSync(path.join(repoDir, 'web/src/content/works'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))

  for (const slug of slugs) {
    assert.ok(mdFiles.includes(slug), `Missing markdown detail file for slug: ${slug}`)
  }
  for (const md of mdFiles) {
    assert.ok(slugs.has(md), `Orphan markdown file not referenced in works.ts: ${md}.md`)
  }
})

test('self-hosted assets, Draco decoder, fonts, and licence files are present', () => {
  for (const rel of [
    'web/public/favicon.svg',
    'web/public/licenses.html',
    'web/public/models/me.glb',
    'web/public/draco/draco_decoder.js',
    'web/public/draco/draco_decoder.wasm',
    'web/public/draco/draco_wasm_wrapper.js',
    'web/public/fonts/lxgw-neo-zhisong-400.woff2',
    'web/public/fonts/stix-two-text-latin.woff2',
    'web/public/fonts/stix-two-text-italic-latin.woff2',
    'web/public/fonts/LICENSE-LXGWNeoZhiSong.txt',
    'web/public/fonts/OFL-STIXTwoText.txt',
    'web/public/vendor/THREE-LICENSE.txt',
    'web/public/textures/env.hdr',
    'web/public/textures/skin_sss_map.webp',
    'web/public/textures/skin_pores_normal.webp',
  ]) {
    assert.ok(exists(rel), `Missing required public asset: ${rel}`)
  }
})

test('browser titles, cross-site naming, and licence page links stay consistent', () => {
  const indexHtml = read('web/index.html')
  const licensesHtml = read('web/public/licenses.html')
  const headerTsx = read('web/src/ui/Header.tsx')
  const worksTsx = read('web/src/ui/Works.tsx')

  assert.match(indexHtml, /<title>RedHeartSecretMan Résumé<\/title>/)
  assert.match(licensesHtml, /<title>RedHeartSecretMan Résumé<\/title>/)
  assert.doesNotMatch(licensesHtml, /RedHeartSecretMan Résumé\s*[-–—]\s*Licen[cs]es/i)

  // Every relative ./ href on licenses.html must resolve to an existing file in web/public or web/index.html
  for (const [, rawHref] of licensesHtml.matchAll(/href="(\.\/[^"]+)"/g)) {
    const clean = rawHref.split('?')[0].split('#')[0].replace(/^\.\//, '')
    if (clean === 'index.html') {
      assert.ok(exists('web/index.html'), 'web/index.html must exist')
    } else {
      assert.ok(exists(path.join('web/public', clean)), `Broken relative link in licenses.html: ${rawHref}`)
    }
  }

  // Unified Landing / Résumé naming across UI and licence page
  assert.match(headerTsx, /homeSite:\s*'Landing'/)
  assert.match(worksTsx, /'主页'\s*:\s*'Landing'/)
  assert.doesNotMatch(licensesHtml, /个人主页|交互简历|\bhomepage\b/i)
  assert.match(licensesHtml, /id="assets-zh"/)
  assert.match(licensesHtml, /id="runtime-zh"/)
  assert.match(licensesHtml, /id="fonts-zh"/)
})

test('GitHub Pages deploy workflow runs typecheck, lint, test, and build', () => {
  const wf = read('.github/workflows/deploy.yml')
  assert.match(wf, /npm run typecheck/)
  assert.match(wf, /npm run lint/)
  assert.match(wf, /npm test/)
  assert.match(wf, /npm run build/)
  assert.match(wf, /path:\s*web\/dist/)
})

test('copy stays free of third-person leaks, inflated adjectives, and stale counts', () => {
  const forbidden = [
    /Google Scholar\s*主页/,
    /高水平期刊/,
    /权威期刊/,
    /旗舰中文期刊/,
    /自动化测试全部通过/,
    /交互式\s*3D\s*个人简历/,
    /无缝接入/,
  ]
  const files = ['web/index.html', 'web/src/ui/Resume.tsx', 'web/src/data/works.ts']
  const worksDir = path.join(repoDir, 'web/src/content/works')
  for (const name of fs.readdirSync(worksDir)) {
    if (name.endsWith('.md')) files.push(`web/src/content/works/${name}`)
  }
  for (const rel of files) {
    const content = read(rel)
    for (const re of forbidden) {
      assert.doesNotMatch(content, re, `Disallowed phrasing ${re} found in ${rel}`)
    }
  }
})

test('every work slug has a bespoke plate diagram using project font tokens', () => {
  const worksSrc = read('web/src/data/works.ts')
  const artworkSrc = read('web/src/ui/Artwork.tsx')
  const slugs = new Set([...worksSrc.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]))
  assert.ok(slugs.size >= 10, `Expected at least 10 work slugs, found ${slugs.size}`)

  for (const slug of slugs) {
    assert.match(
      artworkSrc,
      new RegExp(`slug\\s*===\\s*'${slug}'`),
      `Missing bespoke WorkSchematic branch for slug: ${slug}`,
    )
  }
  assert.doesNotMatch(
    artworkSrc,
    /fontFamily\s*=\s*["']monospace["']/,
    'Artwork.tsx must use CSS font tokens instead of hardcoded monospace',
  )
})
