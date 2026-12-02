import { identiconDataUri } from '../identicon'

/**
 * identicon.spec.ts tests deterministic Beam geometric face avatar data URIs and
 * their SVG structure. Normalization and empty seeds receive dedicated cases, while a
 * sample set verifies variation, facial geometry primitives, and coverage across both
 * circular/squircle face shapes and smile variants.
 */

/**
 * decodeSvg removes the SVG data-URI prefix and decodes its markup. Tests pass
 * generator output so assertions can inspect the viewBox, face container, eyes, and
 * mouth path directly.
 */
function decodeSvg(dataUri: string): string {
  return decodeURIComponent(dataUri.replace(/^data:image\/svg\+xml,/, ''))
}

describe('identiconDataUri', () => {
  /**
   * The same email-like seed is passed to the avatar generator twice. Both calls return
   * identical data URIs, protecting deterministic rendering for a stable normalized
   * identity.
   */
  it('相同种子生成完全相同的头像', () => {
    expect(identiconDataUri('alice@example.com')).toBe(identiconDataUri('alice@example.com'))
  })

  /**
   * A seed differs only by surrounding spaces and letter case. Both forms produce the
   * same avatar URI after normalization, keeping cosmetic spelling changes from
   * changing identity display.
   */
  it('种子归一化：忽略大小写与首尾空格', () => {
    expect(identiconDataUri('  Alice@Example.COM ')).toBe(identiconDataUri('alice@example.com'))
  })

  /**
   * Empty and whitespace-only seeds cannot supply an avatar identity. Both resolve to
   * the same question-mark seed pattern, giving missing identities a deterministic
   * image.
   */
  it('空种子兜底为固定图案', () => {
    expect(identiconDataUri('')).toBe(identiconDataUri('?'))
    expect(identiconDataUri('   ')).toBe(identiconDataUri('?'))
  })

  /**
   * Five distinct sample seeds are rendered to avatar URIs. Their outputs are distinct
   * in this fixture set, checking useful variation without asserting universal
   * collision freedom.
   */
  it('不同种子生成互不相同的头像', () => {
    const seeds = [
      'alice@example.com',
      'bob@example.com',
      'carol@example.com',
      'dave@example.com',
      'erin@example.com',
    ]
    const outputs = new Set(seeds.map(identiconDataUri))
    expect(outputs.size).toBe(seeds.length)
  })

  /**
   * A generated avatar is decoded from its SVG data URI. Its markup declares an
   * 80x80 viewBox, a backdrop rectangle, a 64x64 face shape, two pill eyes, and a
   * mouth path without SVG filters.
   */
  it('输出为 80x80 Beam 几何表情 SVG data URI', () => {
    const dataUri = identiconDataUri('alice@example.com')
    expect(dataUri.startsWith('data:image/svg+xml,')).toBe(true)
    const svg = decodeSvg(dataUri)
    expect(svg).toContain('viewBox="0 0 80 80"')
    expect(svg).toContain('width="64" height="64"')
    expect(svg.match(/width="4" height="6" rx="2"/g)).toHaveLength(2)
    expect(svg).toContain('<path d="M 33 46')
    expect(svg).not.toContain('<filter')
  })

  /**
   * Thirty sequential user seeds are decoded to inspect face shapes and mouth styles.
   * The sample spans circular and squircle face wrappers as well as open and curved
   * smiles so avatars retain visual variety across users.
   */
  it('覆盖圆形/圆角脸型与多种微笑表情', () => {
    const svgs = Array.from({ length: 30 }, (_, index) =>
      decodeSvg(identiconDataUri(`user-${index + 1}`)),
    )

    expect(svgs.some((svg) => svg.includes('rx="32"'))).toBe(true)
    expect(svgs.some((svg) => svg.includes('rx="16"'))).toBe(true)
    expect(svgs.some((svg) => svg.includes('a 7 7 0 0 0 14 0 z'))).toBe(true)
    expect(svgs.some((svg) => svg.includes('stroke-linecap="round"'))).toBe(true)
  })
})
