/**
 * identicon.ts generates deterministic Beam-style geometric face SVG avatar data URIs
 * from normalized seed strings. It hashes each trimmed, lowercased seed into a
 * synchronous pseudorandom sequence, picks a curated high-contrast colorway, arranges a
 * shifted face shape with expressive eyes and mouth, and encodes standalone vector markup.
 */

/**
 * BeamColorway holds three curated hex colors ordered as backdrop fill, geometric face
 * fill, and high-contrast ink for eyes and mouth.
 */
type BeamColorway = readonly [string, string, string]

/**
 * BeamGeometry holds the deterministic transforms, corner radius, eye spacing, and mouth
 * style that differentiate one Beam avatar from another.
 */
interface BeamGeometry {
  wrapperOffsetX: number /* horizontal face-shape shift in viewBox units */
  wrapperOffsetY: number /* vertical face-shape shift in viewBox units */
  wrapperRotationDeg: number /* face-shape tilt angle in degrees */
  wrapperCornerRadius: number /* rounded-square or circular face corner radius */
  featureOffsetX: number /* horizontal eye-and-mouth shift in viewBox units */
  featureOffsetY: number /* vertical eye-and-mouth shift in viewBox units */
  eyeSpread: number /* horizontal distance from center to each eye */
  openMouth: boolean /* true renders a filled smile; false renders a curved stroke */
}

/**
 * Canvas geometry constants bound the square SVG viewBox and keep face shapes, eyes,
 * and mouths inside the circular avatar clip at every rendered size.
 */
const VIEWBOX_SIZE = 80
const CANVAS_CENTER = VIEWBOX_SIZE / 2
const FACE_ORIGIN = 8
const FACE_SIZE = 64
const FACE_CIRCLE_RADIUS = 32
const FACE_SQUIRCLE_RADIUS = 16
const WRAPPER_OFFSET_RANGE = 14
const WRAPPER_ROTATION_RANGE = 52
const FEATURE_DRIFT_X_RANGE = 8
const FEATURE_DRIFT_Y_RANGE = 6
const EYE_MIN_SPREAD = 6
const EYE_SPREAD_SPAN = 4
const EYE_WIDTH = 4
const EYE_HEIGHT = 6
const EYE_RADIUS = 2
const EYE_Y = 31
const MOUTH_BASE_Y = 46
const MOUTH_HALF_WIDTH = 7

/**
 * BEAM_COLORWAYS supplies eighteen curated backdrop, face, and feature-ink triples
 * tuned for crisp facial legibility and balanced contrast on light and dark surfaces.
 */
const BEAM_COLORWAYS: readonly BeamColorway[] = [
  ['#0284C7', '#A5F3FC', '#0F172A'],
  ['#1D4ED8', '#38BDF8', '#0F172A'],
  ['#0F766E', '#5EEAD4', '#0F172A'],
  ['#4F46E5', '#C4B5FD', '#1E1B4B'],
  ['#7C3AED', '#F0ABFC', '#2E1065'],
  ['#DB2777', '#FBCFE8', '#500724'],
  ['#EA580C', '#FDE047', '#431407'],
  ['#059669', '#A7F3D0', '#064E3B'],
  ['#0891B2', '#00D2FF', '#071A2A'],
  ['#E11D48', '#FDBA74', '#450A0A'],
  ['#2563EB', '#FDE68A', '#1E3A8A'],
  ['#6D28D9', '#34D399', '#064E3B'],
  ['#1E293B', '#38BDF8', '#0F172A'],
  ['#0E7490', '#FB7185', '#FFFFFF'],
  ['#312E81', '#818CF8', '#FFFFFF'],
  ['#9D174D', '#F472B6', '#FFFFFF'],
  ['#065F46', '#10B981', '#FFFFFF'],
  ['#9A3412', '#F97316', '#FFFFFF'],
]

/**
 * fnv1a hashes the seed's UTF-16 code units into an unsigned 32-bit value. Math.imul
 * retains 32-bit multiplication behavior, providing repeatable input for the
 * synchronous avatar generator.
 */
function fnv1a(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    // Multiply by the FNV prime with 32-bit wrapping for repeatable patterns.
    hash = Math.imul(hash, 0x01000193)
  }

  // Expose the hash as an unsigned 32-bit generator seed.
  return hash >>> 0
}

/**
 * mulberry32 creates a stateful pseudorandom generator from an unsigned 32-bit seed.
 * Each call advances its private state and returns a deterministic value in the
 * half-open interval from zero to one.
 */
function mulberry32(seed: number): () => number {
  // Truncate the seed to the generator's unsigned 32-bit state.
  let state = seed >>> 0
  return () => {
    // Wrap each advance before mixing its pseudorandom output bits.
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    // Scale unsigned 32-bit output into the half-open unit interval.
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * roundCoord rounds a floating-point coordinate to one decimal place to keep SVG
 * attributes compact and deterministic.
 */
function roundCoord(value: number): number {
  // Keep one decimal digit so encoded SVG attributes stay short without visible drift.
  return Math.round(value * 10) / 10
}

/**
 * sampleBeamGeometry derives deterministic face-shape and feature coordinates from the
 * seeded generator. Feature offsets track half the wrapper shift plus a bounded drift so
 * eyes and mouths stay comfortably inside both circular and squircle face shapes.
 */
function sampleBeamGeometry(random: () => number): BeamGeometry {
  const wrapperOffsetX = roundCoord((random() - 0.5) * WRAPPER_OFFSET_RANGE)
  const wrapperOffsetY = roundCoord((random() - 0.5) * WRAPPER_OFFSET_RANGE)
  const wrapperRotationDeg = Math.floor((random() - 0.5) * WRAPPER_ROTATION_RANGE)
  const wrapperCornerRadius = random() < 0.5 ? FACE_CIRCLE_RADIUS : FACE_SQUIRCLE_RADIUS
  const eyeSpread = roundCoord(EYE_MIN_SPREAD + random() * EYE_SPREAD_SPAN)
  // Follow half of the face shift so facial features remain centered inside the face block.
  const featureOffsetX = roundCoord(wrapperOffsetX * 0.5 + (random() - 0.5) * FEATURE_DRIFT_X_RANGE)
  const featureOffsetY = roundCoord(wrapperOffsetY * 0.5 + (random() - 0.5) * FEATURE_DRIFT_Y_RANGE)
  const openMouth = random() < 0.45

  return {
    wrapperOffsetX,
    wrapperOffsetY,
    wrapperRotationDeg,
    wrapperCornerRadius,
    featureOffsetX,
    featureOffsetY,
    eyeSpread,
    openMouth,
  }
}

/**
 * buildMouthMarkup renders either a filled semicircle smile or a rounded curved stroke
 * using the colorway's ink color. Both variants share the same horizontal span so every
 * avatar reads clearly from small filter icons to large profile previews.
 */
function buildMouthMarkup(openMouth: boolean, inkColor: string): string {
  const startX = CANVAS_CENTER - MOUTH_HALF_WIDTH
  const endX = CANVAS_CENTER + MOUTH_HALF_WIDTH

  if (openMouth) {
    return `<path d="M ${startX} ${MOUTH_BASE_Y} a ${MOUTH_HALF_WIDTH} ${MOUTH_HALF_WIDTH} 0 0 0 ${MOUTH_HALF_WIDTH * 2} 0 z" fill="${inkColor}"/>`
  }

  return `<path d="M ${startX} ${MOUTH_BASE_Y} Q ${CANVAS_CENTER} ${MOUTH_BASE_Y + 8} ${endX} ${MOUTH_BASE_Y}" fill="none" stroke="${inkColor}" stroke-width="2.6" stroke-linecap="round"/>`
}

/**
 * identiconDataUri creates a percent-encoded SVG data URI for a deterministic Beam
 * geometric face avatar. Seeds are trimmed and lowercased, empty seeds fall back to a
 * question mark, and identical normalized seeds always return identical markup.
 */
export function identiconDataUri(seed: string): string {
  const normalized = seed.trim().toLowerCase() || '?'
  const random = mulberry32(fnv1a(normalized))

  const colorwayIndex = Math.floor(random() * BEAM_COLORWAYS.length)
  const [backdropColor, faceColor, inkColor] = BEAM_COLORWAYS[colorwayIndex]
  const geometry = sampleBeamGeometry(random)

  const leftEyeX = roundCoord(CANVAS_CENTER - geometry.eyeSpread - EYE_WIDTH / 2)
  const rightEyeX = roundCoord(CANVAS_CENTER + geometry.eyeSpread - EYE_WIDTH / 2)
  const wrapperTransform = `translate(${geometry.wrapperOffsetX} ${geometry.wrapperOffsetY}) rotate(${geometry.wrapperRotationDeg} ${CANVAS_CENTER} ${CANVAS_CENTER})`
  const featureTransform = `translate(${geometry.featureOffsetX} ${geometry.featureOffsetY})`
  const mouthMarkup = buildMouthMarkup(geometry.openMouth, inkColor)

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}">`,
    `<rect width="${VIEWBOX_SIZE}" height="${VIEWBOX_SIZE}" fill="${backdropColor}"/>`,
    `<rect x="${FACE_ORIGIN}" y="${FACE_ORIGIN}" width="${FACE_SIZE}" height="${FACE_SIZE}" rx="${geometry.wrapperCornerRadius}" fill="${faceColor}" transform="${wrapperTransform}"/>`,
    `<g transform="${featureTransform}">`,
    `<rect x="${leftEyeX}" y="${EYE_Y}" width="${EYE_WIDTH}" height="${EYE_HEIGHT}" rx="${EYE_RADIUS}" fill="${inkColor}"/>`,
    `<rect x="${rightEyeX}" y="${EYE_Y}" width="${EYE_WIDTH}" height="${EYE_HEIGHT}" rx="${EYE_RADIUS}" fill="${inkColor}"/>`,
    mouthMarkup,
    '</g>',
    '</svg>',
  ].join('')

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
