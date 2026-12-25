// Bilingual work detail loader: reads src/content/works/<slug>.md
// Supports optional `<!-- lang:en -->` divider and `*En` frontmatter fields
// so switching between 中文 and EN renders full authentic prose in both languages.

import type { Lang } from '../store'

export interface WorkDoc {
  slug: string
  title?: string
  banner?: string
  year?: string
  role?: string
  tags?: string[]
  link?: string
  body: string
}

interface RawWorkDoc {
  slug: string
  title?: string
  titleEn?: string
  banner?: string
  year?: string
  role?: string
  roleEn?: string
  tags?: string[]
  tagsEn?: string[]
  link?: string
  bodyZh: string
  bodyEn?: string
}

const files = import.meta.glob('../content/works/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>
  body: string
} {
  const m = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/.exec(raw)
  if (!m) return { data: {}, body: raw }
  const data: Record<string, string | string[]> = {}
  for (const line of m[1].split('\n')) {
    const mm = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim())
    if (!mm) continue
    const rawVal = mm[2].trim()
    let val: string | string[]
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      val = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else {
      val = rawVal.replace(/^['"]|['"]$/g, '')
    }
    data[mm[1]] = val
  }
  return { data, body: m[2].trim() }
}

const docs: Record<string, RawWorkDoc> = {}
for (const filePath in files) {
  const slug = filePath.split('/').pop()!.replace(/\.md$/, '')
  const { data, body } = parseFrontmatter(files[filePath])
  const [zhPart, enPart] = body.split(/<!--\s*lang:en\s*-->/i)
  docs[slug] = {
    slug,
    title: data.title as string | undefined,
    titleEn: data.titleEn as string | undefined,
    banner: data.banner as string | undefined,
    year: data.year as string | undefined,
    role: data.role as string | undefined,
    roleEn: data.roleEn as string | undefined,
    tags: data.tags as string[] | undefined,
    tagsEn: data.tagsEn as string[] | undefined,
    link: data.link as string | undefined,
    bodyZh: (zhPart || '').trim(),
    bodyEn: enPart ? enPart.trim() : undefined,
  }
}

export function getWorkDoc(slug?: string, lang: Lang = 'zh'): WorkDoc | null {
  if (!slug) return null
  const raw = docs[slug]
  if (!raw) return null
  if (lang === 'en') {
    return {
      slug: raw.slug,
      title: raw.titleEn || raw.title,
      banner: raw.banner,
      year: raw.year,
      role: raw.roleEn || raw.role,
      tags: raw.tagsEn || raw.tags,
      link: raw.link,
      body: raw.bodyEn || raw.bodyZh,
    }
  }
  return {
    slug: raw.slug,
    title: raw.title,
    banner: raw.banner,
    year: raw.year,
    role: raw.role,
    tags: raw.tags,
    link: raw.link,
    body: raw.bodyZh,
  }
}
