import {
  createThemes,
  DEFAULT_PALETTE,
  DEFAULT_SUBDUED_PALETTE,
  type Palette,
} from '@bsky.app/alf'

const REPLIT_PALETTE: Palette = {
  ...DEFAULT_PALETTE,
  contrast_0: '#FFFFFF',
  contrast_25: '#F7F9FC',
  contrast_50: '#EEF2F7',
  contrast_100: '#DFE5EE',
  contrast_200: '#C5CEDD',
  contrast_300: '#B8C3D6',
  contrast_400: '#8592A8',
  contrast_500: '#65728A',
  contrast_600: '#62718C',
  contrast_700: '#3C465A',
  contrast_800: '#394661',
  contrast_900: '#28334A',
  contrast_950: '#172033',
  contrast_975: '#0E1525',
  contrast_1000: '#070B14',
  primary_25: '#FFF8F3',
  primary_50: '#FFEDE0',
  primary_100: '#FFD6B8',
  primary_200: '#FFB785',
  primary_300: '#FF944D',
  primary_400: '#FA7824',
  primary_500: '#F26207',
  primary_600: '#D95200',
  primary_700: '#B54400',
  primary_800: '#8C3400',
  primary_900: '#632500',
  primary_950: '#451900',
  primary_975: '#2E1000',
}

const REPLIT_SUBDUED_PALETTE: Palette = {
  ...DEFAULT_SUBDUED_PALETTE,
  contrast_0: '#FFFFFF',
  contrast_25: '#F4F7FC',
  contrast_50: '#EDF1F8',
  contrast_100: '#E6ECF5',
  contrast_200: '#D4DDEB',
  contrast_300: '#C2CCE0',
  contrast_400: '#A7B4CC',
  contrast_500: '#94A3BD',
  contrast_600: '#8392AD',
  contrast_700: '#556585',
  contrast_800: '#3F4D6B',
  contrast_900: '#2E3A54',
  contrast_950: '#1B2438',
  contrast_975: '#121A2E',
  contrast_1000: '#0B1120',
  primary_25: '#FFF8F3',
  primary_50: '#FFEDE0',
  primary_100: '#FFD6B8',
  primary_200: '#FFB785',
  primary_300: '#FF9854',
  primary_400: '#FF7E33',
  primary_500: '#F26207',
  primary_600: '#D95200',
  primary_700: '#B54400',
  primary_800: '#8C3400',
  primary_900: '#632500',
  primary_950: '#451900',
  primary_975: '#2E1000',
}

const DEFAULT_THEMES = createThemes({
  defaultPalette: REPLIT_PALETTE,
  subduedPalette: REPLIT_SUBDUED_PALETTE,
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
