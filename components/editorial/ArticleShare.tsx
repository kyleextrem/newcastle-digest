'use client'

import { useState } from 'react'
import { trackArticleShare } from '@/lib/analytics'

export function ArticleShare({
  url,
  title,
  articleId,
  contentSection,
}: {
  url: string
  title: string
  articleId: string
  contentSection?: 'journal' | 'getaways' | string
}) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      trackArticleShare({
        article_id: articleId,
        method: 'copy',
        content_section: contentSection,
      })
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  async function nativeShare() {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await copyLink()
      return
    }
    try {
      await navigator.share({ title, url })
      trackArticleShare({
        article_id: articleId,
        method: 'native',
        content_section: contentSection,
      })
    } catch {
      // User cancelled or share failed; keep the page quiet.
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copyLink}
        className="rounded-full border border-[#251f18]/15 px-4 py-2 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#849bff] hover:text-[#849bff]"
      >
        {copied ? 'Link copied' : 'Copy link'}
      </button>
      <button
        type="button"
        onClick={nativeShare}
        className="rounded-full border border-[#251f18]/15 px-4 py-2 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#849bff] hover:text-[#849bff]"
      >
        Share
      </button>
    </div>
  )
}
