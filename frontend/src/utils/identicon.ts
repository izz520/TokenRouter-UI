/**
 * identicon.ts maps normalized seed strings deterministically to a bundled set of
 * thirty-six hand-drawn kawaii animal avatar assets. It imports the static images eagerly
 * via Vite glob resolution in stable filename order and mixes an FNV-1a hash so
 * sequential user identifiers spread evenly across the full set.
 */

/**
 * avatarModules eagerly resolves every bundled default avatar JPEG inside the shared
 * avatars asset folder into its Vite-managed public URL.
 */
const avatarModules = import.meta.glob<string>('../assets/avatars/*.jpg', {
  eager: true,
  import: 'default',
})

/**
 * buildAvatarCatalog sorts discovered avatar modules by filename into a deterministic
 * indexable list. It throws when no bundled assets are discovered so misconfigured builds
 * fail immediately rather than rendering broken images.
 */
function buildAvatarCatalog(modules: Record<string, string>): readonly string[] {
  const urls = Object.entries(modules)
    .sort(([leftPath], [rightPath]) => leftPath.localeCompare(rightPath))
    .map(([, url]) => url)

  if (urls.length === 0) {
    throw new Error('Default avatar catalog is empty.')
  }

  return urls
}

/**
 * DEFAULT_AVATAR_URLS holds the ordered list of thirty-six bundled kawaii animal avatar
 * URLs shared across all deterministic avatar lookups.
 */
const DEFAULT_AVATAR_URLS = buildAvatarCatalog(avatarModules)

/**
 * fnv1a hashes the seed's UTF-16 code units into an unsigned 32-bit value. Math.imul
 * retains 32-bit multiplication behavior so identical seeds always produce the same base
 * hash across runtimes.
 */
function fnv1a(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    // Multiply by the FNV prime with 32-bit wrapping for repeatable hashes.
    hash = Math.imul(hash, 0x01000193)
  }

  // Expose the hash as an unsigned 32-bit integer before avalanche mixing.
  return hash >>> 0
}

/**
 * mixHash applies a Murmur-style 32-bit avalanche finalizer so sequential numeric seeds
 * such as user-1 and user-2 distribute uniformly across the modulo bucket range.
 */
function mixHash(seed: number): number {
  let value = (seed + 0x6d2b79f5) >>> 0
  value = Math.imul(value ^ (value >>> 15), value | 1)
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
  // Return an unsigned 32-bit value suitable for non-negative modulo indexing.
  return (value ^ (value >>> 14)) >>> 0
}

/**
 * identiconDataUri selects a deterministic bundled avatar URL for the given seed string.
 * Seeds are trimmed and lowercased, empty seeds fall back to a question mark, and
 * identical normalized seeds always resolve to the same avatar asset.
 */
export function identiconDataUri(seed: string): string {
  const normalized = seed.trim().toLowerCase() || '?'
  const index = mixHash(fnv1a(normalized)) % DEFAULT_AVATAR_URLS.length
  return DEFAULT_AVATAR_URLS[index]
}
