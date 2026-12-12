import { resolveGroupBadgeClass, resolveGroupBadgeTone } from '../groupBadgeColor'

/**
 * groupBadgeColor.spec.ts verifies brand-driven color resolution for routing group tags
 * across display brands, group names, requestable models, execution platforms,
 * descriptions, and protocol families. Each case protects sub2api-aligned brand colors
 * and cross-page color consistency for custom-named pools.
 */

describe('groupBadgeColor', () => {
  /**
   * Groups identify Anthropic, GPT/OpenAI, GLM/Zhipu, DeepSeek, Gemini, Kimi, Qwen, and
   * Grok by name without an explicit display brand. Each resolves to its distinct brand
   * color, keeping DeepSeek royal blue separate from GPT green.
   */
  it('按品牌名称映射到彼此区分的主题色', () => {
    expect(resolveGroupBadgeTone({ name: 'Claude Max 特价' })).toBe('amber')
    expect(resolveGroupBadgeTone({ name: 'Cluade Kiro' })).toBe('amber')
    expect(resolveGroupBadgeTone({ name: 'Kiro不降智企业版' })).toBe('amber')
    expect(resolveGroupBadgeTone({ name: 'GPT-5 专属' })).toBe('green')
    expect(resolveGroupBadgeTone({ name: 'Codex 渠道' })).toBe('green')
    expect(resolveGroupBadgeTone({ name: 'GLM' })).toBe('purple')
    expect(resolveGroupBadgeTone({ name: 'DeepSeek' })).toBe('blue')
    expect(resolveGroupBadgeTone({ name: 'Deepseek福利分组' })).toBe('blue')
    expect(resolveGroupBadgeTone({ name: 'Gemini4' })).toBe('sky')
    expect(resolveGroupBadgeTone({ name: 'Kimi' })).toBe('pink')
    expect(resolveGroupBadgeTone({ name: 'Qwen' })).toBe('orange')
    expect(resolveGroupBadgeTone({ name: 'Grok分组' })).toBe('zinc')
  })

  /**
   * Custom-named OpenAI pools appear in API key lists with models, descriptions, or
   * OpenAI-only protocols and in usage logs with platform openai. Every view resolves all
   * of them to the same GPT green tone.
   */
  it('同属 GPT 品牌的自定义名称分组在 API 密钥与使用记录中颜色完全统一', () => {
    expect(
      resolveGroupBadgeTone({
        name: 'Image2生图',
        description: '支持gpt-image-2',
        models: ['gpt-image-2'],
        allowedProtocols: ['openai_images_generations', 'openai_images_edits'],
      }),
    ).toBe('green')
    expect(resolveGroupBadgeTone({ name: 'Image2生图', platform: 'openai' })).toBe('green')
    expect(
      resolveGroupBadgeTone({
        name: 'Plus号池',
        description: 'Plus号池，不支持生图',
        allowedProtocols: ['openai_responses', 'openai_chat_completions'],
      }),
    ).toBe('green')
    expect(resolveGroupBadgeTone({ name: 'Plus号池', platform: 'openai' })).toBe('green')
    expect(
      resolveGroupBadgeTone({
        name: 'PRO号池',
        description: 'GPT PRO分组',
      }),
    ).toBe('green')
    expect(
      resolveGroupBadgeTone({
        name: 'EDU',
        models: ['claude-sonnet-4-6', 'claude-opus-4-6'],
      }),
    ).toBe('amber')
    expect(resolveGroupBadgeTone({ name: 'EDU', platform: 'anthropic' })).toBe('amber')
    expect(
      resolveGroupBadgeTone({
        name: 'PRO号池',
        description: 'GPT PRO分组',
        platform: 'anthropic',
      }),
    ).toBe('green')
  })

  /**
   * An explicit displayBrand conflicts with the group name and execution platform. The
   * configured displayBrand takes precedence so administrator overrides remain
   * authoritative.
   */
  it('显式 displayBrand 优先于分组名、模型与平台', () => {
    expect(
      resolveGroupBadgeTone({
        displayBrand: 'Anthropic',
        name: 'GPT-测试',
        models: ['gpt-5'],
        platform: 'openai',
      }),
    ).toBe('amber')
  })

  /**
   * A cross-protocol group allows both Anthropic Messages and OpenAI Chat Completions and
   * has no brand metadata. Protocol inference refuses to guess a conflicting brand color,
   * returning null and neutral gray badge classes instead.
   */
  it('无法识别品牌的自定义分组回退中性灰，不随机套用其他品牌颜色', () => {
    expect(
      resolveGroupBadgeTone({
        name: '通用混合池',
        allowedProtocols: ['anthropic_messages', 'openai_chat_completions'],
      }),
    ).toBeNull()
    expect(resolveGroupBadgeClass({ name: '通用混合池' })).toContain('bg-surface-subtle')
    expect(resolveGroupBadgeClass({ name: 'Claude' })).toContain('bg-amber-50')
    expect(resolveGroupBadgeClass({ name: 'GPT' })).toContain('bg-green-50')
    expect(resolveGroupBadgeClass({ name: 'GLM' })).toContain('bg-purple-50')
    expect(resolveGroupBadgeClass({ name: 'DeepSeek' })).toContain('bg-blue-50')
  })
})
