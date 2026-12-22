import type { IThemeRGB } from './types';

/**
 * Dark theme
 * RGB values extracted from the existing dark mode CSS variables
 */
export const darkTheme: IThemeRGB = {
  // Text colors
  'rgb-text-primary': '217 217 217', // #d9d9d9 (planner foreground)
  'rgb-text-secondary': '159 173 188', // #9fadbc (planner steel)
  'rgb-text-secondary-alt': '146 154 166', // #929aa6
  'rgb-text-tertiary': '146 154 166', // #929aa6
  'rgb-text-muted': '179 182 189', // #b3b6bd (Click UI text.muted)
  'rgb-badge-label': '217 217 217', // SwatGPT palette
  'rgb-text-warning': '245 158 11', // #f59e0b (amber-500)
  'rgb-text-destructive': '248 113 113', // #f87171 (red-400)
  'rgb-shimmer-base': '255 255 255', // #ffffff, carried at 0.8 alpha
  'rgb-shimmer-dip': '179 179 179', // #b3b3b3

  // Link and accent colors
  'rgb-link': '96 165 250', // #60a5fa (blue-400)
  'rgb-link-hover': '147 197 253', // #93c5fd (blue-300)
  'rgb-link-visited': '192 132 252', // #c084fc (purple-400)
  'rgb-link-prose': '217 217 217', // SwatGPT palette
  'rgb-accent-primary': '244 101 35', // #f46523 (SCCS orange)
  'rgb-accent-primary-hover': '246 128 74', // #f6804a

  // Ring colors (not defined in dark mode, using default)
  'rgb-ring-primary': '146 154 166', // #929aa6 (3:1+ on every navy surface)
  'rgb-focus-outline': '255 255 255', // #ffffff
  'rgb-focus-control': '217 217 217', // SwatGPT palette

  // Header colors
  'rgb-header-primary': '37 46 62', // #252e3e
  'rgb-header-hover': '52 63 82', // #343f52
  'rgb-header-button-hover': '37 46 62', // #252e3e

  // Surface colors
  'rgb-surface-active': '74 86 106', // #4a566a
  'rgb-surface-active-alt': '37 46 62', // #252e3e
  'rgb-surface-hover': '43 53 70', // #2b3546
  'rgb-surface-hover-alt': '52 63 82', // #343f52
  'rgb-surface-pressed': '43 53 70', // SwatGPT palette
  'rgb-surface-composer-hover': '52 63 82', // #343f52
  'rgb-surface-primary': '12 16 25', // #0c1019 (planner background)
  'rgb-chart-widget-surface': '40 40 40', // #282828 (Click UI chart widget)
  'rgb-chart-widget-stroke': '50 50 50', // #323232 (Click UI chart widget)
  'rgb-surface-primary-alt': '21 29 43', // #151d2b (planner navbar)
  'rgb-surface-primary-contrast': '21 29 43', // #151d2b (planner navbar)
  'rgb-surface-secondary': '26 35 50', // #1a2332
  'rgb-surface-secondary-alt': '26 35 50', // #1a2332
  'rgb-surface-tertiary': '37 46 62', // #252e3e
  'rgb-surface-tertiary-alt': '37 46 62', // #252e3e
  'rgb-surface-dialog': '17 23 34', // #111722
  'rgb-dialog-title': '217 217 217', // SwatGPT palette
  'rgb-surface-overlay': '0 0 0', // #000 (black)
  'rgb-surface-media-overlay': '0 0 0', // #000 (black, over the user's media in both modes)
  'rgb-text-on-media': '255 255 255', // #fff (white)
  'rgb-surface-media-chip': '0 0 0', // #000 (black), carried at 0.65 alpha
  'rgb-surface-submit': '168 74 18', // #a84a12 (SCCS ember; white label at AA)
  'rgb-surface-submit-hover': '143 62 14', // #8f3e0e
  'rgb-surface-destructive': '153 27 27', // #991b1b (red-800)
  'rgb-surface-destructive-hover': '127 29 29', // #7f1d1d (red-900)
  'rgb-surface-chat': '37 46 62', // #252e3e
  'rgb-surface-code': '26 35 50', // SwatGPT palette
  'rgb-surface-code-body': '21 29 43', // SwatGPT palette
  'rgb-surface-code-inline': '52 63 82', // SwatGPT palette
  'rgb-prose-bullet': '43 53 70', // SwatGPT palette
  'rgb-prose-quote-bar': '43 53 70', // SwatGPT palette
  'rgb-surface-qr': '255 255 255', // #fff (white, so the code stays scannable)
  'rgb-surface-inverted': '255 255 255', // #fff (white)
  'rgb-surface-inverted-hover': '217 217 217', // #d9d9d9
  'rgb-surface-inverted-pressed': '217 217 217', // SwatGPT palette
  'rgb-button-primary': '255 255 255', // #fff (white, matching surface-inverted)
  'rgb-button-primary-hover': '217 217 217', // SwatGPT palette
  'rgb-text-inverted': '21 29 43', // #151d2b
  'rgb-surface-fixed': '255 253 248', // #fffdf8 (card) — same in light + dark
  'rgb-surface-fixed-hover': '241 235 224', // #f1ebe0 (beige) — same in light + dark
  'rgb-text-fixed': '26 31 46', // #1a1f2e (ink) — same in light + dark

  // Border colors
  'rgb-border-light': '26 35 50', // SwatGPT palette
  'rgb-border-medium': '43 53 70', // SwatGPT palette
  'rgb-border-medium-alt': '43 53 70', // SwatGPT palette
  'rgb-border-heavy': '74 86 106', // #4a566a
  'rgb-border-xheavy': '146 154 166', // #929aa6
  'rgb-drawer-edge': '146 154 166', // SwatGPT palette
  'rgb-border-destructive': '239 68 68', // #ef4444 (red-500)
  'rgb-border-control': '26 35 50', // SwatGPT palette
  'rgb-border-field-focus': '217 217 217', // SwatGPT palette
  'rgb-focus-subtle': '74 86 106', // SwatGPT palette
  'rgb-field-fill': '12 16 25', // SwatGPT palette
  'rgb-field-text': '217 217 217', // SwatGPT palette
  'rgb-surface-tooltip': '12 16 25', // SwatGPT palette
  'rgb-text-tooltip': '217 217 217', // SwatGPT palette
  'rgb-alert-error-fill': '69 10 10', // matching status-error-subtle
  'rgb-alert-error-border': '153 27 27', // matching status-error-border
  'rgb-surface-canvas': '21 29 43', // SwatGPT palette
  'rgb-surface-user-message': '37 46 62', // SwatGPT palette
  'rgb-surface-card': '26 35 50', // SwatGPT palette
  'rgb-surface-card-hover': '37 46 62', // SwatGPT palette
  'rgb-surface-nav-hover': '37 46 62', // SwatGPT palette
  'rgb-surface-nav-selected': '37 46 62', // SwatGPT palette
  'rgb-surface-tab-selected': '37 46 62', // SwatGPT palette
  'rgb-surface-menu': '26 35 50', // SwatGPT palette
  'rgb-surface-popover': '26 35 50', // SwatGPT palette
  'rgb-border-menu': '26 35 50', // SwatGPT palette
  'rgb-surface-composer': '37 46 62', // SwatGPT palette
  'rgb-surface-search': '26 35 50', // SwatGPT palette
  'rgb-surface-sidebar': '21 29 43', // SwatGPT palette
  'rgb-surface-disabled': '37 46 62', // SwatGPT palette
  'rgb-text-disabled': '146 154 166', // SwatGPT palette
  'rgb-border-disabled': '43 53 70', // SwatGPT palette

  // Status colors
  'rgb-status-success': '110 231 183', // #6ee7b7 (green-300)
  'rgb-status-success-subtle': '2 44 34', // #022c22 (green-950)
  'rgb-status-success-border': '6 95 70', // #065f46 (green-800)
  /** Not `green-800` like its border twin: this fill also paints bare marks
   *  (selection checks, the version timeline rail, prompt chips) that have to
   *  clear 3:1 against the #212121 panel, and green-800 reached only 2.10:1
   *  there. Balanced instead, the same way light's `#02855e` is: 4.55:1 under
   *  the white `text-on-status` label and 3.54:1 against the panel. */
  'rgb-status-success-strong': '8 135 89', // #088759
  'rgb-status-info': '147 197 253', // #93c5fd (blue-300)
  'rgb-status-info-subtle': '23 37 84', // #172554 (blue-950)
  'rgb-status-info-border': '30 64 175', // #1e40af (blue-800)
  'rgb-status-info-strong': '52 63 82', // #343f52
  'rgb-status-warning': '252 211 77', // #fcd34d (amber-300)
  'rgb-status-warning-subtle': '69 26 3', // #451a03 (amber-950)
  'rgb-status-warning-border': '146 64 14', // #92400e (amber-800)
  'rgb-status-warning-strong': '146 64 14', // #92400e (amber-800)
  'rgb-status-error': '252 165 165', // #fca5a5 (red-300)
  'rgb-status-error-subtle': '69 10 10', // #450a0a (red-950)
  'rgb-status-error-border': '153 27 27', // #991b1b (red-800)
  'rgb-status-error-strong': '153 27 27', // #991b1b (red-800)
  'rgb-status-neutral': '159 173 188', // #9fadbc (planner steel)
  'rgb-status-neutral-subtle': '26 35 50', // #1a2332
  'rgb-status-neutral-border': '37 46 62', // #252e3e
  /** Verified mark. Not `status-info`'s `blue-300`, which is a text hue and
   *  leaves a white check at 1.35:1. The card it sits on is `surface-dialog`
   *  at rest and `surface-tertiary` (#2f2f2f) on hover, and that hover is the
   *  binding constraint: `#0b74d4` held the panel at 3.42:1 but fell to 2.85:1
   *  there. Both relationships are graphical (WCAG 1.4.11): 3.23:1 against the
   *  hover surface, 4.52:1 against the resting dialog, and 4.14:1 under the
   *  white `text-on-status` check. No hue clears 3:1 on #2f2f2f and 4.5:1
   *  under a white check at once — the check would have to stop being white. */
  'rgb-status-verified': '26 127 216', // #1a7fd8
  'rgb-text-on-status': '255 255 255', // #fff (white)

  // Brand colors
  'rgb-brand-purple': '171 104 255', // #ab68ff
  'rgb-avatar-fill': '121 137 255', // #7989ff (the default avatar fill in every bundled theme)
  /** White, not the #ececec primary text: the glyph is a graphical object (WCAG 1.4.11) and
   *  #ececec held only 2.6:1 on the #7989ff fill, where white reaches 3.07:1. */
  'rgb-avatar-text': '255 255 255', // #ffffff
  'rgb-avatar-placeholder': '37 46 62', // SwatGPT palette
  'rgb-avatar-edge': '240 246 252', // #f0f6fc at 10%, a hairline that only shows against a dark page
  'rgb-illustration-subtle': '175 193 255', // #afc1ff
  'rgb-illustration': '121 137 255', // #7989ff
  'rgb-illustration-strong': '60 70 255', // #3c46ff
  'rgb-scrollbar-thumb': '255 255 255', // #ffffff
  'rgb-page-canvas': '21 29 43', // SwatGPT palette
  'rgb-select-fill': '255 255 255', // #ffffff
  'rgb-select-edge': '142 142 160', // #8e8ea0
  'rgb-button-neutral-border': '52 63 82', // SwatGPT palette
  'rgb-button-neutral-text': '255 255 240', // #fffff0
  'rgb-button-neutral-hover': '52 63 82', // SwatGPT palette
  'rgb-link-inline': '82 160 255', // #52a0ff
  'rgb-toast-edge': '67 90 111', // #435a6f
  'rgb-stroke-ink': '255 255 255', // #ffffff at 30%
  'rgb-file-document': '255 85 136', // #ff5588
  'rgb-file-sheet': '16 163 127', // #10a37f
  'rgb-file-code': '255 110 60', // #ff6e3c
  'rgb-file-artifact': '45 48 92', // #2d305c
  'rgb-file-audio': '255 107 53', // #ff6b35
  'rgb-file-video': '139 92 246', // #8b5cf6
  'rgb-file-generic': '0 0 255', // #0000ff
  'rgb-file-ink': '255 255 255', // #ffffff

  /** Code syntax highlighting, measured against the `surface-code` fill. The
   *  comment and meta values are the flattened equivalents of the alpha-blended
   *  whites this palette used before it was tokenized: 50% and 60% white over
   *  the #212121 code surface. */
  'rgb-syntax-text': '255 255 255', // #fff (white)
  'rgb-syntax-comment': '144 144 144', // #909090
  'rgb-syntax-meta': '166 166 166', // #a6a6a6
  'rgb-syntax-builtin': '233 149 12', // #e9950c
  'rgb-syntax-keyword': '46 149 211', // #2e95d3
  'rgb-syntax-string': '0 166 125', // #00a67d
  'rgb-syntax-attr': '223 48 121', // #df3079
  'rgb-syntax-title': '242 44 61', // #f22c3d

  /** Categorical series scale — the same eight hues stepped for the #212121
   *  surface: worst adjacent CVD ΔE 13.0, normal-vision ΔE 19.0, all ≥ 3:1.
   *  Slot 8 is muted rather than the light mode's saturated indigo because a
   *  slot also fills a badge chip under `text-on-status` white: #8c98e6 carried
   *  that glyph at only 2.71:1, this reads 3.66:1 and still clears 3.66:1 on
   *  every series surface. */
  'rgb-series-1': '9 140 238', // #098cee (cerulean)
  'rgb-series-2': '217 87 35', // #d95723 (orange)
  'rgb-series-3': '6 158 152', // #069e98 (aqua)
  'rgb-series-4': '200 133 12', // #c8850c (amber)
  'rgb-series-5': '213 82 130', // #d55282 (magenta)
  'rgb-series-6': '171 104 254', // #ab68fe (violet)
  'rgb-series-7': '80 167 49', // #50a731 (green)
  'rgb-series-8': '120 130 190', // #8082be (indigo)
  'rgb-category-icon-1': '9 140 238', // #098cee (matching series-1)
  'rgb-category-icon-2': '217 87 35', // #d95723 (matching series-2)
  'rgb-category-icon-4': '200 133 12', // #c8850c (matching series-4)
  'rgb-category-icon-5': '213 82 130', // #d55282 (matching series-5)
  'rgb-category-icon-6': '171 104 254', // #ab68fe (matching series-6)
  'rgb-category-icon-7': '80 167 49', // #50a731 (matching series-7)

  /** Unchecked switch track. 3.38:1 against the page and the `surface-primary`
   *  thumb, 5.74:1 against the checked `surface-inverted` track. */
  'rgb-switch-unchecked': '102 102 102', // #666666
  'rgb-switch-thumb': '13 13 13', // #0d0d0d (gray-900, matching surface-primary)
  'rgb-checkbox-fill': '12 16 25', // SwatGPT palette
  'rgb-table-header-text': '159 173 188', // SwatGPT palette
  'rgb-table-header-fill': '17 23 34', // SwatGPT palette

  // Presentation
  'rgb-presentation': '26 35 50', // #1a2332
};
