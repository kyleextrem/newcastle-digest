export type EditorialSlot = 'feature' | 'overlay' | 'standard' | 'compact'

/**
 * Picks a magazine grid for the number of stories actually on the page.
 * One story is a wide feature. Two sit side by side. Larger sets stay in a
 * regular grid so a twelfth or thirtieth article does not leave an empty row.
 */
export function editorialSlots(count: number): EditorialSlot[] {
  if (count <= 0) return []
  if (count === 1) return ['standard']
  if (count === 2) return ['standard', 'standard']
  if (count === 3) return ['overlay', 'standard', 'standard']
  if (count <= 8) return Array.from({ length: count }, () => 'standard' as const)
  return Array.from({ length: count }, () => 'compact' as const)
}

export function editorialGridClass(count: number): string {
  if (count <= 1) return 'grid gap-8'
  if (count === 2) return 'grid gap-8 md:grid-cols-2'
  if (count === 3) return 'grid gap-8 md:grid-cols-2'
  if (count <= 8) return 'grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3'
  return 'grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'
}
