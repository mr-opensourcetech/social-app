import {
  createThemes,
  DEFAULT_PALETTE,
  DEFAULT_SUBDUED_PALETTE,
} from '@bsky.app/alf'

/**
 * Solid companions for links, focus rings, and controls that cannot use a
 * gradient. Keep the middle tones dark enough for text on light backgrounds.
 */
const primaryPalette = {
  primary_25: '#FFF5FA',
  primary_50: '#FFE8F4',
  primary_100: '#FFD1E8',
  primary_200: '#FFA8D3',
  primary_300: '#FF80BF',
  primary_400: '#FF69B4',
  primary_500: '#D10F74',
  primary_600: '#B00D62',
  primary_700: '#8F0A50',
  primary_800: '#70083F',
  primary_900: '#52062E',
  primary_950: '#3D0522',
  primary_975: '#2B0418',
}

const DEFAULT_THEMES = createThemes({
  defaultPalette: {...DEFAULT_PALETTE, ...primaryPalette},
  subduedPalette: {...DEFAULT_SUBDUED_PALETTE, ...primaryPalette},
})

export const themes = {
  lightPalette: DEFAULT_THEMES.light.palette,
  darkPalette: DEFAULT_THEMES.dark.palette,
  dimPalette: DEFAULT_THEMES.dim.palette,
  light: DEFAULT_THEMES.light,
  dark: DEFAULT_THEMES.dark,
  dim: DEFAULT_THEMES.dim,
}

/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const lightPalette = DEFAULT_THEMES.light.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const darkPalette = DEFAULT_THEMES.dark.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const dimPalette = DEFAULT_THEMES.dim.palette
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const light = DEFAULT_THEMES.light
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dark = DEFAULT_THEMES.dark
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dim = DEFAULT_THEMES.dim
