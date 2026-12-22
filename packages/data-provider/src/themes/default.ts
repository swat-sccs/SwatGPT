import type { IThemeRGB } from './types';

/**
 * Default light theme
 * RGB values extracted from the existing CSS variables
 */
export const defaultTheme: IThemeRGB = {
  // Text colors
  'rgb-text-primary': '26 31 46', // #1a1f2e (ink)
  'rgb-text-secondary': '68 74 90', // #444a5a
  'rgb-text-secondary-alt': '87 92 106', // #575c6a (muted ink)
  'rgb-text-tertiary': '87 92 106', // #575c6a (muted ink)
  'rgb-text-muted': '105 110 121', // #696e79 (Click UI text.muted)
  'rgb-badge-label': '26 31 46', // SwatGPT palette
  'rgb-text-warning': '180 83 9', // #b45309 (amber-700)
  'rgb-text-destructive': '185 28 28', // #b91c1c (red-700)
  'rgb-shimmer-base': '26 31 46', // SwatGPT palette
  'rgb-shimmer-dip': '129 130 134', // #818286

  // Link and accent colors
  'rgb-link': '37 99 235', // #2563eb (blue-600)
  'rgb-link-hover': '29 78 216', // #1d4ed8 (blue-700)
  'rgb-link-visited': '147 51 234', // #9333ea (purple-600)
  'rgb-link-prose': '37 99 235', // #2563eb (blue-600, matching link)
  'rgb-accent-primary': '168 74 18', // #a84a12 (SCCS ember)
  'rgb-accent-primary-hover': '143 62 14', // #8f3e0e

  // Ring colors
  'rgb-ring-primary': '87 92 106', // #575c6a (muted ink)
  'rgb-focus-outline': '0 0 0', // #000000
  'rgb-focus-control': '26 31 46', // SwatGPT palette

  // Header colors
  'rgb-header-primary': '255 253 248', // #fffdf8 (card)
  'rgb-header-hover': '250 246 239', // #faf6ef (paper)
  'rgb-header-button-hover': '250 246 239', // #faf6ef (paper)

  // Surface colors
  'rgb-surface-active': '241 235 224', // #f1ebe0 (beige)
  'rgb-surface-active-alt': '232 225 211', // #e8e1d3
  'rgb-surface-hover': '232 225 211', // #e8e1d3
  'rgb-surface-hover-alt': '213 208 196', // #d5d0c4
  'rgb-surface-pressed': '232 225 211', // SwatGPT palette
  'rgb-surface-composer-hover': '232 225 211', // #e8e1d3
  'rgb-surface-primary': '255 253 248', // #fffdf8 (card)
  'rgb-chart-widget-surface': '255 253 248', // SwatGPT palette
  'rgb-chart-widget-stroke': '232 225 211', // SwatGPT palette
  'rgb-surface-primary-alt': '250 246 239', // #faf6ef (paper)
  'rgb-surface-primary-contrast': '241 235 224', // #f1ebe0 (beige)
  'rgb-surface-secondary': '250 246 239', // #faf6ef (paper)
  'rgb-surface-secondary-alt': '232 225 211', // #e8e1d3
  'rgb-surface-tertiary': '241 235 224', // #f1ebe0 (beige)
  'rgb-surface-tertiary-alt': '255 253 248', // #fffdf8 (card)
  'rgb-surface-dialog': '255 253 248', // #fffdf8 (card)
  'rgb-dialog-title': '26 31 46', // SwatGPT palette
  'rgb-surface-overlay': '68 74 90', // SwatGPT palette
  'rgb-surface-media-overlay': '0 0 0', // #000 (black, over the user's media in both modes)
  'rgb-text-on-media': '255 255 255', // #fff (white)
  'rgb-surface-media-chip': '255 255 255', // #fff (white), carried at 0.75 alpha
  'rgb-surface-submit': '168 74 18', // #a84a12 (SCCS ember)
  'rgb-surface-submit-hover': '143 62 14', // #8f3e0e
  'rgb-surface-destructive': '185 28 28', // #b91c1c (red-700)
  'rgb-surface-destructive-hover': '153 27 27', // #991b1b (red-800)
  'rgb-surface-chat': '255 253 248', // #fffdf8 (card)
  'rgb-surface-code': '250 246 239', // SwatGPT palette
  'rgb-surface-code-body': '255 253 248', // SwatGPT palette
  'rgb-surface-code-inline': '232 225 211', // SwatGPT palette
  'rgb-prose-bullet': '213 208 196', // SwatGPT palette
  'rgb-prose-quote-bar': '213 208 196', // SwatGPT palette
  'rgb-surface-qr': '255 255 255', // #fff (white)
  'rgb-surface-inverted': '20 24 37', // #141825 (deep ink)
  'rgb-surface-inverted-hover': '49 54 70', // #313646
  'rgb-surface-inverted-pressed': '49 54 70', // SwatGPT palette
  'rgb-button-primary': '20 24 37', // SwatGPT palette
  'rgb-button-primary-hover': '49 54 70', // SwatGPT palette
  'rgb-text-inverted': '255 255 255', // #fff (white)
  'rgb-surface-fixed': '255 253 248', // #fffdf8 (card) — same in light + dark
  'rgb-surface-fixed-hover': '241 235 224', // #f1ebe0 (beige) — same in light + dark
  'rgb-text-fixed': '26 31 46', // #1a1f2e (ink) — same in light + dark

  // Border colors
  'rgb-border-light': '232 225 211', // #e8e1d3
  'rgb-border-medium': '213 208 196', // #d5d0c4
  'rgb-border-medium-alt': '213 208 196', // #d5d0c4
  'rgb-border-heavy': '138 143 156', // #8a8f9c
  'rgb-border-xheavy': '87 92 106', // #575c6a
  'rgb-drawer-edge': '250 246 239', // SwatGPT palette
  'rgb-border-destructive': '220 38 38', // #dc2626 (red-600)
  'rgb-border-control': '232 225 211', // SwatGPT palette
  'rgb-border-field-focus': '26 31 46', // SwatGPT palette
  'rgb-focus-subtle': '138 143 156', // SwatGPT palette
  'rgb-field-fill': '255 253 248', // SwatGPT palette
  'rgb-field-text': '26 31 46', // SwatGPT palette
  'rgb-surface-tooltip': '255 253 248', // SwatGPT palette
  'rgb-text-tooltip': '26 31 46', // SwatGPT palette
  'rgb-alert-error-fill': '254 242 242', // matching status-error-subtle
  'rgb-alert-error-border': '252 165 165', // matching status-error-border
  'rgb-surface-canvas': '250 246 239', // SwatGPT palette
  'rgb-surface-user-message': '241 235 224', // SwatGPT palette
  'rgb-surface-card': '250 246 239', // SwatGPT palette
  'rgb-surface-card-hover': '241 235 224', // SwatGPT palette
  'rgb-surface-nav-hover': '232 225 211', // SwatGPT palette
  'rgb-surface-nav-selected': '232 225 211', // SwatGPT palette
  'rgb-surface-tab-selected': '241 235 224', // SwatGPT palette
  'rgb-surface-menu': '255 253 248', // SwatGPT palette
  'rgb-surface-popover': '255 253 248', // SwatGPT palette
  'rgb-border-menu': '232 225 211', // SwatGPT palette
  'rgb-surface-composer': '255 253 248', // SwatGPT palette
  'rgb-surface-search': '250 246 239', // SwatGPT palette
  'rgb-surface-sidebar': '250 246 239', // SwatGPT palette
  'rgb-surface-disabled': '241 235 224', // SwatGPT palette
  'rgb-text-disabled': '138 143 156', // SwatGPT palette
  'rgb-border-disabled': '232 225 211', // SwatGPT palette

  // Status colors
  'rgb-status-success': '4 120 87', // #047857 (green-700)
  'rgb-status-success-subtle': '236 253 245', // #ecfdf5 (green-50)
  'rgb-status-success-border': '110 231 183', // #6ee7b7 (green-300)
  'rgb-status-success-strong': '2 133 94', // #02855e
  'rgb-status-info': '37 99 235', // #2563eb (blue-600)
  'rgb-status-info-subtle': '239 246 255', // #eff6ff (blue-50)
  'rgb-status-info-border': '147 197 253', // #93c5fd (blue-300)
  'rgb-status-info-strong': '87 92 106', // #575c6a (muted ink)
  'rgb-status-warning': '180 83 9', // #b45309 (amber-700)
  'rgb-status-warning-subtle': '255 251 235', // #fffbeb (amber-50)
  'rgb-status-warning-border': '252 211 77', // #fcd34d (amber-300)
  'rgb-status-warning-strong': '199 82 9', // #c75209
  'rgb-status-error': '185 28 28', // #b91c1c (red-700)
  'rgb-status-error-subtle': '254 242 242', // #fef2f2 (red-50)
  'rgb-status-error-border': '252 165 165', // #fca5a5 (red-300)
  'rgb-status-error-strong': '224 47 31', // #e02f1f
  'rgb-status-neutral': '68 74 90', // #444a5a
  'rgb-status-neutral-subtle': '241 235 224', // #f1ebe0 (beige)
  'rgb-status-neutral-border': '213 208 196', // #d5d0c4
  /** Verified mark. `blue-600` doubles as `status-info` here, and that is the
   *  point: one blue for "this is informational/first-party", 5.17:1 under the
   *  white label and 4.83:1 against the panel. */
  'rgb-status-verified': '37 99 235', // #2563eb (blue-600)
  'rgb-text-on-status': '255 255 255', // #fff (white)

  // Brand colors
  'rgb-brand-purple': '126 34 206', // #7e22ce (purple-700)
  'rgb-avatar-fill': '121 137 255', // #7989ff (the default avatar fill in every bundled theme)
  'rgb-avatar-text': '26 31 46', // SwatGPT palette
  'rgb-avatar-placeholder': '250 246 239', // SwatGPT palette
  'rgb-avatar-edge': '240 246 252', // #f0f6fc at 10%, a hairline that only shows against a dark page
  'rgb-illustration-subtle': '175 193 255', // #afc1ff
  'rgb-illustration': '121 137 255', // #7989ff
  'rgb-illustration-strong': '60 70 255', // #3c46ff
  'rgb-scrollbar-thumb': '0 0 0', // #000000
  'rgb-page-canvas': '250 246 239', // SwatGPT palette
  'rgb-select-fill': '255 255 255', // #ffffff
  'rgb-select-edge': '142 142 160', // #8e8ea0
  'rgb-button-neutral-border': '0 0 0', // #000000 at 10%
  'rgb-button-neutral-text': '64 65 79', // #40414f
  'rgb-button-neutral-hover': '246 242 234', // SwatGPT palette
  'rgb-link-inline': '0 102 204', // #0066cc
  'rgb-toast-edge': '67 90 111', // #435a6f
  'rgb-stroke-ink': '0 0 0', // #000000 at 10%
  'rgb-file-document': '255 85 136', // #ff5588
  'rgb-file-sheet': '16 163 127', // #10a37f
  'rgb-file-code': '255 110 60', // #ff6e3c
  'rgb-file-artifact': '45 48 92', // #2d305c
  'rgb-file-audio': '255 107 53', // #ff6b35
  'rgb-file-video': '139 92 246', // #8b5cf6
  'rgb-file-generic': '0 0 255', // #0000ff
  'rgb-file-ink': '255 255 255', // #ffffff

  /** Code syntax highlighting, measured against the `surface-code` and `surface-code-body` fills. */
  'rgb-syntax-text': '26 31 46', // SwatGPT palette
  'rgb-syntax-comment': '87 92 106', // SwatGPT palette
  'rgb-syntax-meta': '68 74 90', // SwatGPT palette
  'rgb-syntax-builtin': '154 103 0', // #9a6700
  'rgb-syntax-keyword': '5 80 174', // #0550ae
  'rgb-syntax-string': '10 123 98', // #0a7b62
  'rgb-syntax-attr': '154 47 106', // #9a2f6a
  'rgb-syntax-title': '180 35 24', // #b42318

  /** Categorical series scale. Steps clear 3:1 against BOTH the popover surface
   *  and the #ececec meter track, with worst adjacent CVD ΔE 12.4 and worst
   *  adjacent normal-vision ΔE 19.0. Slot order is the CVD-safety mechanism:
   *  indigo(8) sits beside green(7) because blue separates from green under
   *  protanopia/deuteranopia where red would not. */
  'rgb-series-1': '5 110 189', // #056ebd (cerulean)
  'rgb-series-2': '233 86 13', // #e9560d (orange)
  'rgb-series-3': '0 148 142', // #00948e (aqua)
  'rgb-series-4': '182 123 5', // #b67b05 (amber)
  'rgb-series-5': '216 90 142', // #d85a8e (magenta)
  'rgb-series-6': '126 35 205', // #7e23cd (violet)
  'rgb-series-7': '1 131 1', // #018301 (green)
  'rgb-series-8': '63 81 181', // #3f51b5 (indigo)
  'rgb-category-icon-1': '5 110 189', // #056ebd (matching series-1)
  'rgb-category-icon-2': '233 86 13', // #e9560d (matching series-2)
  'rgb-category-icon-4': '182 123 5', // #b67b05 (matching series-4)
  'rgb-category-icon-5': '216 90 142', // #d85a8e (matching series-5)
  'rgb-category-icon-6': '126 35 205', // #7e23cd (matching series-6)
  'rgb-category-icon-7': '1 131 1', // #018301 (matching series-7)

  /** Unchecked switch track. 3.03:1 against the white page and the
   *  `surface-primary` thumb, 5.91:1 against the checked `surface-inverted`
   *  track, so the control reads in either state. */
  'rgb-switch-unchecked': '148 148 148', // #949494
  'rgb-switch-thumb': '255 255 255', // #fff (white, matching surface-primary)
  'rgb-checkbox-fill': '255 253 248', // SwatGPT palette
  'rgb-table-header-text': '68 74 90', // SwatGPT palette
  'rgb-table-header-fill': '255 253 248', // SwatGPT palette

  // Presentation
  'rgb-presentation': '255 253 248', // #fffdf8 (card)
};
