import { resolveProviderBrandKey, type ProviderBrandKey } from './providerBrand'

/**
 * groupBadgeColor.ts resolves Tailwind badge classes for routing group tags strictly from
 * provider brand and platform signals so every group belonging to the same provider family
 * shares one consistent color across API key lists, group selectors, usage records, and
 * error logs. Unbranded custom groups without identifiable provider metadata fall back to
 * neutral gray rather than unrelated colors.
 */

/**
 * GroupBadgeTone enumerates the brand color ramps aligned with sub2api group conventions.
 */
export type GroupBadgeTone =
  | 'amber'
  | 'green'
  | 'purple'
  | 'blue'
  | 'sky'
  | 'pink'
  | 'orange'
  | 'fuchsia'
  | 'zinc'
  | 'cyan'
  | 'rose'
  | 'indigo'
  | 'violet'
  | 'yellow'

/**
 * GroupBadgeColorInput supplies the group and request metadata inspected in priority order
 * to determine a group's provider brand tone.
 */
export interface GroupBadgeColorInput {
  displayBrand?: string | null /* admin-configured group brand label */
  name?: string | null /* group display name or raw name */
  platform?: string | null /* executing upstream platform when available */
  description?: string | null /* optional group description text */
  models?: readonly string[] | null /* requestable model IDs bound to the group */
  allowedProtocols?: readonly string[] | null /* admitted client protocol IDs */
}

/**
 * NEUTRAL_GROUP_BADGE_CLASS provides the outlined neutral style used when a group has no
 * recognizable provider brand, platform, model family, or protocol family.
 */
const NEUTRAL_GROUP_BADGE_CLASS =
  'ring-1 ring-inset bg-surface-subtle text-gray-900 ring-black/8 dark:text-dark-50 dark:ring-dark-600'

/**
 * GROUP_TONE_CLASSES pairs soft light surfaces and translucent dark surfaces with crisp
 * inset rings so each provider family stays distinct in both light and dark modes.
 */
// check-ui-allow: the Grok brand swatch uses a monochrome palette.
const GROUP_TONE_CLASSES: Record<GroupBadgeTone, string> = {
  amber:
    'ring-1 ring-inset bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30',
  green:
    'ring-1 ring-inset bg-green-50 text-green-700 ring-green-200 dark:bg-green-500/15 dark:text-green-300 dark:ring-green-400/30',
  purple:
    'ring-1 ring-inset bg-purple-50 text-purple-700 ring-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:ring-purple-400/30',
  blue: 'ring-1 ring-inset bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/30',
  sky: 'ring-1 ring-inset bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/30',
  pink: 'ring-1 ring-inset bg-pink-50 text-pink-700 ring-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:ring-pink-400/30',
  orange:
    'ring-1 ring-inset bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-400/30',
  fuchsia:
    'ring-1 ring-inset bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:ring-fuchsia-400/30',
  zinc: 'ring-1 ring-inset bg-zinc-100 text-zinc-700 ring-zinc-300 dark:bg-zinc-500/20 dark:text-zinc-200 dark:ring-zinc-400/30',
  cyan: 'ring-1 ring-inset bg-cyan-50 text-cyan-700 ring-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-400/30',
  rose: 'ring-1 ring-inset bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30',
  indigo:
    'ring-1 ring-inset bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/30',
  violet:
    'ring-1 ring-inset bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-400/30',
  yellow:
    'ring-1 ring-inset bg-yellow-50 text-yellow-700 ring-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:ring-yellow-400/30',
}

/**
 * BRAND_KEY_TONES maps recognized provider brand keys to their signature group colors:
 * Anthropic amber, OpenAI/GPT green, Zhipu/GLM purple, DeepSeek royal blue, Gemini sky,
 * Kimi pink, Grok zinc, and Alibaba/Qwen orange.
 */
const BRAND_KEY_TONES: Partial<Record<ProviderBrandKey, GroupBadgeTone>> = {
  anthropic: 'amber',
  openai: 'green',
  zhipu: 'purple',
  deepseek: 'blue',
  google: 'sky',
  moonshot: 'pink',
  alibaba: 'orange',
  xai: 'zinc',
  minimax: 'rose',
  perplexity: 'cyan',
  openrouter: 'violet',
  mistral: 'yellow',
  meta: 'blue',
  cohere: 'cyan',
  baidu: 'sky',
  iflytek: 'blue',
  tencent: 'indigo',
  ai360: 'cyan',
  zeroone: 'green',
  doubao: 'blue',
  xiaomi: 'orange',
  dify: 'blue',
  coze: 'purple',
  cloudflare: 'orange',
}

/**
 * EXTRA_KEYWORD_TONES recognizes platform identifiers, model families, and common pool
 * shorthand absent from providerBrand aliases without altering shared brand labels.
 */
const EXTRA_KEYWORD_TONES: ReadonlyArray<readonly [string, GroupBadgeTone]> = [
  ['antigravity', 'fuchsia'],
  ['qoder', 'cyan'],
  ['kiro', 'amber'],
  ['cluade', 'amber'],
  ['opus', 'amber'],
  ['sonnet', 'amber'],
  ['haiku', 'amber'],
  ['codex', 'green'],
  ['oai', 'green'],
]

/**
 * matchToneFromText inspects one candidate string for known provider brands or extra
 * platform and model keywords. Exact tokens take precedence over substring matches so
 * short aliases such as oai never match unrelated words.
 */
function matchToneFromText(raw?: string | null): GroupBadgeTone | null {
  const trimmed = raw?.trim()
  if (!trimmed) {
    return null
  }

  const brandKey = resolveProviderBrandKey(trimmed)
  if (brandKey && BRAND_KEY_TONES[brandKey]) {
    return BRAND_KEY_TONES[brandKey]!
  }

  const lower = trimmed.toLocaleLowerCase()
  const tokens = lower.split(/[\s_/|,;:()[\]{}-]+/).filter(Boolean)
  for (const token of tokens) {
    const exactMatch = EXTRA_KEYWORD_TONES.find(([keyword]) => keyword === token)
    if (exactMatch) {
      return exactMatch[1]
    }
  }

  const compact = lower.replace(/[\s_-]+/g, '')
  for (const [keyword, tone] of EXTRA_KEYWORD_TONES) {
    // Require at least four characters before substring matching to avoid false positives.
    if (keyword.length >= 4 && compact.includes(keyword)) {
      return tone
    }
  }

  return null
}

/**
 * matchToneFromModels identifies the dominant provider brand tone across a group's
 * requestable model identifiers so custom-named pools inherit their model family's color.
 */
function matchToneFromModels(models?: readonly string[] | null): GroupBadgeTone | null {
  if (!models || models.length === 0) {
    return null
  }

  const counts = new Map<GroupBadgeTone, number>()
  let bestTone: GroupBadgeTone | null = null
  let bestCount = 0

  for (const model of models) {
    const tone = matchToneFromText(model)
    if (!tone) {
      continue
    }
    const nextCount = (counts.get(tone) ?? 0) + 1
    counts.set(tone, nextCount)
    if (nextCount > bestCount) {
      bestTone = tone
      bestCount = nextCount
    }
  }

  return bestTone
}

/**
 * matchToneFromProtocols infers a brand tone only when a group's allowed protocols
 * clearly belong to one provider family, avoiding false matches on generic cross-protocol
 * groups that allow both Anthropic Messages and OpenAI Chat Completions.
 */
function matchToneFromProtocols(protocols?: readonly string[] | null): GroupBadgeTone | null {
  if (!protocols || protocols.length === 0) {
    return null
  }

  const normalized = protocols
    .map((protocol) => protocol.trim().toLocaleLowerCase())
    .filter(Boolean)
  if (normalized.length === 0) {
    return null
  }

  if (normalized.some((protocol) => protocol.startsWith('grok_'))) {
    return 'zinc'
  }
  if (normalized.some((protocol) => protocol.startsWith('gemini_'))) {
    return 'sky'
  }
  if (normalized.every((protocol) => protocol.startsWith('openai_'))) {
    return 'green'
  }
  if (normalized.every((protocol) => protocol.startsWith('anthropic_'))) {
    return 'amber'
  }

  return null
}

/**
 * resolveGroupBadgeTone determines a group's brand tone in strict priority order:
 * explicit displayBrand, group name keywords, group models, group description keywords,
 * single-family allowed protocols, and executing or provider platform fallback.
 * Unidentifiable groups return null so they keep neutral styling instead of conflicting
 * brand colors.
 */
export function resolveGroupBadgeTone(input: GroupBadgeColorInput): GroupBadgeTone | null {
  return (
    matchToneFromText(input.displayBrand) ??
    matchToneFromText(input.name) ??
    matchToneFromModels(input.models) ??
    matchToneFromText(input.description) ??
    matchToneFromProtocols(input.allowedProtocols) ??
    matchToneFromText(input.platform)
  )
}

/**
 * resolveGroupBadgeClass returns the complete Tailwind ring, background, and text class
 * string for a group badge or composite group chip. Groups with no identifiable brand
 * metadata fall back to the neutral outlined classes.
 */
export function resolveGroupBadgeClass(input: GroupBadgeColorInput): string {
  const tone = resolveGroupBadgeTone(input)
  return tone ? GROUP_TONE_CLASSES[tone] : NEUTRAL_GROUP_BADGE_CLASS
}
