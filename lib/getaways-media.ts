import { urlFor, type JournalPost, type SanityImage } from '@/lib/sanity'

export type GetawayCoverSource = JournalPost & {
  fixtureCoverUrl?: string
}

export function getawayImageUrl(
  image: SanityImage | undefined,
  width: number,
  height: number,
): string | null {
  if (!image) return null
  return urlFor(image).width(width).height(height).fit('crop').url()
}

export function getawayCoverUrl(
  post: GetawayCoverSource | null | undefined,
  width: number,
  height: number,
): string | null {
  if (!post) return null
  if (post.fixtureCoverUrl) return post.fixtureCoverUrl
  return getawayImageUrl(post.coverImage, width, height)
}
