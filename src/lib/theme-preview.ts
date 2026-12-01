/**
 * Theme preview links: `/?theme=<id>` shows the whole site in another of this pack's themes, for
 * this browser only, so a merchant can compare looks or send a demo link. There is no switcher
 * on the page; the site theme is still the one chosen in Site settings. `/?theme=` (empty) goes
 * back to it. Turn the links off with THEME_PREVIEW=false.
 *
 * No database imports: also used by src/proxy.ts.
 */
export const THEME_COOKIE = 'ostoa_theme'
export const THEME_PARAM = 'theme'

export const themePreviewEnabled = () => process.env.THEME_PREVIEW !== 'false'

export const isThemeId = (v: string | null | undefined): v is string =>
  !!v && /^[a-z0-9-]{1,40}$/.test(v)
