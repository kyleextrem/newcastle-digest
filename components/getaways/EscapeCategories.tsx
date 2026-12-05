'use client'

import {
  ESCAPE_CATEGORIES,
  type EscapeCategoryId,
} from '@/lib/getaways-discovery'
import { trackGetawaysCategorySelect } from '@/lib/analytics'

export function EscapeCategories({
  activeCategories,
  onSelect,
  selected,
}: {
  activeCategories: EscapeCategoryId[]
  selected?: EscapeCategoryId | 'any'
  onSelect?: (category: EscapeCategoryId) => void
}) {
  if (activeCategories.length === 0) return null

  const visible = ESCAPE_CATEGORIES.filter((category) =>
    activeCategories.includes(category.id),
  )

  return (
    <section className="border-y border-[#251f18]/08 bg-[#faf9f6] px-4 py-16 sm:px-6 md:px-8 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
          Escape styles
        </p>
        <h2 className="mt-3 max-w-2xl font-sans-main text-4xl font-black uppercase tracking-tighter text-[#251f18] md:text-5xl">
          Find your kind of escape
        </h2>
        <p className="mt-4 max-w-xl font-sans-main text-base leading-relaxed text-[#251f18]/60">
          Weekend escapes, day trips, food and wine - start with the kind of trip you actually want.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-px bg-[#251f18]/10 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((category) => {
            const isActive = selected === category.id
            return (
              <a
                key={category.id}
                href={`#getaway-finder`}
                onClick={() => {
                  trackGetawaysCategorySelect({
                    category_id: category.id,
                    placement: 'escape_categories',
                  })
                  onSelect?.(category.id)
                }}
                className={`group block bg-[#faf9f6] px-6 py-8 transition-colors hover:bg-[#f3f1eb] md:px-8 md:py-10 ${
                  isActive ? 'bg-[#f3f1eb]' : ''
                }`}
              >
                <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
                  Getaway type
                </p>
                <h3 className="mt-3 font-sans-main text-2xl font-black uppercase tracking-tighter text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-3xl">
                  {category.label}
                </h3>
                <p className="mt-3 font-sans-main text-sm leading-relaxed text-[#251f18]/60 md:text-base">
                  {category.description}
                </p>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
