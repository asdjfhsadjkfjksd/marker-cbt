const LIGHT_TEXT = '#FFFFFF'
const DARK_TEXT = '#000000'

function getRelativeLuminance(hex: string): number {
  if (!/^#[\da-f]{6}$/i.test(hex)) return 0.92

  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export function isDarkBackground(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.179
}

export function getReadableTextColor(hex: string): string {
  return isDarkBackground(hex) ? LIGHT_TEXT : DARK_TEXT
}

export function getSubtleMutedColor(hex: string): string {
  return isDarkBackground(hex) ? '#9CA3AF' : '#57534E'
}

export function getSubtleBorderColor(hex: string): string {
  return isDarkBackground(hex)
    ? 'rgba(255,255,255,0.14)'
    : 'rgba(20,20,19,0.12)'
}

export type SemanticStatus = 'correct' | 'wrong'

export function deriveSemanticColorVariables(
  hex: string,
  isDark: boolean,
  status: SemanticStatus,
): Record<string, string> {
  if (!/^#[\da-f]{6}$/i.test(hex)) {
    throw new Error('상태 색상은 #RRGGBB 형식이어야 합니다.')
  }

  const surfaceMix = isDark ? 18 : 8
  const choiceMix = isDark ? 24 : 14
  const borderMix = isDark ? 55 : 42

  return {
    [`--status-${status}`]: hex,
    [`--card-${status}-bg`]: `color-mix(in srgb, ${hex} ${surfaceMix}%, var(--color-card))`,
    [`--card-${status}-border`]: `color-mix(in srgb, ${hex} ${borderMix}%, var(--color-card-border))`,
    [`--card-${status}-accent`]: hex,
    [`--choice-${status}-bg`]: `color-mix(in srgb, ${hex} ${choiceMix}%, var(--color-card))`,
    [`--choice-${status}-border`]: hex,
    [`--choice-${status}-text`]: 'var(--color-card-text)',
    [`--badge-${status}-bg`]: hex,
    [`--badge-${status}-text`]: getReadableTextColor(hex),
  }
}
