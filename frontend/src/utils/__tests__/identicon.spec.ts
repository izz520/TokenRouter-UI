import { identiconDataUri } from '../identicon'

/**
 * identicon.spec.ts tests deterministic avatar asset selection from the bundled
 * thirty-six-avatar catalog. Normalization and empty seeds receive dedicated cases,
 * while a broad sequential sample verifies that hashed user identifiers span every
 * bundled kawaii animal avatar.
 */

describe('identiconDataUri', () => {
  /**
   * The same email-like seed is passed to the avatar selector twice. Both calls return
   * identical asset URLs, protecting deterministic rendering for a stable normalized
   * identity.
   */
  it('相同种子生成完全相同的头像', () => {
    expect(identiconDataUri('alice@example.com')).toBe(identiconDataUri('alice@example.com'))
  })

  /**
   * A seed differs only by surrounding spaces and letter case. Both forms produce the
   * same avatar URL after normalization, keeping cosmetic spelling changes from changing
   * identity display.
   */
  it('种子归一化：忽略大小写与首尾空格', () => {
    expect(identiconDataUri('  Alice@Example.COM ')).toBe(identiconDataUri('alice@example.com'))
  })

  /**
   * Empty and whitespace-only seeds cannot supply an avatar identity. Both resolve to
   * the same question-mark seed asset, giving missing identities a deterministic image.
   */
  it('空种子兜底为固定头像', () => {
    expect(identiconDataUri('')).toBe(identiconDataUri('?'))
    expect(identiconDataUri('   ')).toBe(identiconDataUri('?'))
  })

  /**
   * Eight distinct sample seeds are resolved to bundled avatar URLs. The set covers
   * multiple distinct images, verifying useful variation without asserting collision
   * freedom for arbitrary inputs.
   */
  it('不同种子映射到多种不同头像', () => {
    const seeds = [
      'alice@example.com',
      'bob@example.com',
      'carol@example.com',
      'dave@example.com',
      'erin@example.com',
      'frank@example.com',
      'grace@example.com',
      'heidi@example.com',
    ]
    const outputs = new Set(seeds.map(identiconDataUri))
    expect(outputs.size).toBeGreaterThanOrEqual(5)
  })

  /**
   * A single user seed is resolved to its default avatar URL. The returned value points
   * to a bundled JPEG asset rather than an empty string or remote external host.
   */
  it('返回内置静态头像资源地址', () => {
    const url = identiconDataUri('alice@example.com')
    expect(url.length).toBeGreaterThan(0)
    expect(url).toMatch(/(\.jpg$|^data:image\/jpeg;base64,)/)
  })

  /**
   * Four hundred sequential user identifiers are mapped through the selector. The
   * distinct output set covers all thirty-six bundled kawaii animal avatars without
   * leaving unused slots.
   */
  it('覆盖全部 36 张内置奶油手绘小团子头像', () => {
    const outputs = new Set(
      Array.from({ length: 400 }, (_, index) => identiconDataUri(`user-${index + 1}`)),
    )

    expect(outputs.size).toBe(36)
  })
})
