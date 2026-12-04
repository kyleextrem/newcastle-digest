import type { TypedObject } from '@portabletext/types'

type HeadingItem = {
  id: string
  text: string
  level: 2 | 3
}

function blockText(block: TypedObject): string {
  const children = (block as { children?: Array<{ text?: string }> }).children
  if (!children?.length) return ''
  return children.map((child) => child.text || '').join('').trim()
}

export function headingAnchorId(block: TypedObject): string {
  const key = (block as { _key?: string })._key
  if (key) return `h-${key}`
  const text = blockText(block)
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80) || 'section'
  )
}

export function extractArticleHeadings(body?: TypedObject[] | null): HeadingItem[] {
  if (!body?.length) return []
  const headings: HeadingItem[] = []

  for (const block of body) {
    const style = (block as { style?: string }).style
    if (style !== 'h2' && style !== 'h3') continue
    const text = blockText(block)
    if (!text) continue
    headings.push({
      id: headingAnchorId(block),
      text,
      level: style === 'h2' ? 2 : 3,
    })
  }

  return headings
}

export function ArticleTableOfContents({ headings }: { headings: HeadingItem[] }) {
  if (headings.length < 3) return null

  return (
    <nav
      aria-label="Table of contents"
      className="mx-auto mb-10 max-w-3xl border border-[#251f18]/10 bg-white px-5 py-5 sm:px-6"
    >
      <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
        In this guide
      </p>
      <ol className="mt-4 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level === 3 ? 'pl-4' : undefined}>
            <a
              href={`#${heading.id}`}
              className="font-sans-main text-base text-[#251f18]/80 underline decoration-[#849bff]/40 underline-offset-4 transition-colors hover:text-[#849bff]"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
