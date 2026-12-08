---
name: Glassy Obsidian
colors:
  surface: '#0f131c'
  surface-dim: '#0f131c'
  surface-bright: '#353943'
  surface-container-lowest: '#0a0e17'
  surface-container-low: '#181b25'
  surface-container: '#1c1f29'
  surface-container-high: '#262a34'
  surface-container-highest: '#31353f'
  on-surface: '#dfe2ef'
  on-surface-variant: '#bcc9cd'
  inverse-surface: '#dfe2ef'
  inverse-on-surface: '#2c303a'
  outline: '#869397'
  outline-variant: '#3d494c'
  surface-tint: '#4cd7f6'
  primary: '#4cd7f6'
  on-primary: '#003640'
  primary-container: '#06b6d4'
  on-primary-container: '#00424f'
  inverse-primary: '#00687a'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffb2b7'
  on-tertiary: '#67001b'
  tertiary-container: '#ff7f8b'
  on-tertiary-container: '#7d0023'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#acedff'
  primary-fixed-dim: '#4cd7f6'
  on-primary-fixed: '#001f26'
  on-primary-fixed-variant: '#004e5c'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#0f131c'
  on-background: '#dfe2ef'
  surface-variant: '#31353f'
typography:
  display:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.03em
  display-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Space Grotesk
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.08em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies an ultra-premium, dark-mode-first aesthetic merging hyper-refined Glassmorphism with deep technical minimalism. Designed for high-end analytical suites, executive telemetry, and modern SaaS dashboards, the visual experience prioritizes spatial depth, absolute optical clarity, and quiet luxury.

Key pillars:
- **Atmospheric Luminosity:** Surfaces do not merely sit atop the canvas; they float, refracting ambient dark space through deep multi-layered blurs and gossamer specular highlights.
- **Precision Technicality:** Balanced typography and precise hairline borders convey executive authority, institutional security, and cutting-edge software craft.
- **Restrained Chromatic Glow:** Neon chromatic energy is kept strictly semantic, using restrained cyan, emerald, and rose light emissions to direct attention without overwhelming the core data.

## Colors

The palette relies on a deep cosmic void canvas layered with chilled neutral zinc undertones and electric semantic accents:

- **Canvas Base (`#030712` to `#090D16`):** The foundational obsidian canvas against which all translucent layers calibrate their refractive indices.
- **Primary / Telemetry Cyan (`#06B6D4`):** The primary brand and interactive focal color. Delivers crisp clarity for active tabs, primary buttons, focal charts, and navigational states.
- **Secondary / Positive Emerald (`#10B981`):** Represents positive growth, health metrics, uptime states, and safe parameters. Glows softly against dark surfaces.
- **Tertiary / Critical Rose (`#F43F5E`):** Represents alerts, downward trends, and destructive actions with high-contrast luminance.
- **Frosted Translucents:** Surface colors are constructed from low-opacity white tints:
  - Surface base: `rgba(255, 255, 255, 0.03)`
  - Surface raised/hover: `rgba(255, 255, 255, 0.07)`
  - Surface overlay/modal: `rgba(255, 255, 255, 0.10)`
  - Hairline glass strokes: `rgba(255, 255, 255, 0.08)` to `rgba(255, 255, 255, 0.15)`

## Typography

The type scale combines the technical, geometric posture of **Space Grotesk** with the neutral, hyper-legible utility of **Inter**.

- **Display & Headlines (Space Grotesk):** Engineered for metric summaries, KPIs, card titles, and section dividers. Tight letter spacing enhances the crisp structural balance of the dashboard.
- **Body & Data Tables (Inter):** Leveraged for long-form context, user configuration panels, metadata strings, and high-density metric rows where legibility under translucency is paramount.
- **Labels & Micro-data (Space Grotesk):** Rendered in uppercase with subtle letter spacing for categorical taxonomy, status chips, timestamps, and badge tickers.

## Layout & Spacing

The layout operates on a 12-column responsive fluid grid designed to maintain expansive breathing room around floating glass cards:

- **Desktop (>= 1280px):** 12-column grid, 2rem (32px) outer margins, 1.5rem (24px) gutters. Complex dashboards favor persistent frosted left rails with fluid multi-card analytical canvas grids.
- **Tablet (768px - 1279px):** 8-column grid, 1.5rem (24px) margins and gutters. Side rails collapse into floating glass docks or headers.
- **Mobile (< 768px):** 4-column layout, 1rem (16px) canvas margins, 0.75rem (12px) gutters. Cards span full width and stack vertically to preserve touch target compliance and readable glass boundaries.

## Elevation & Depth

Visual hierarchy does not use solid opaque shifts; it leverages progressive optical filtration, specular rim highlights, and ambient dark diffusion:

1. **Backdrop Blurs:** Core cards employ `backdrop-filter: blur(24px) saturate(140%)`, softening the multi-hue radial glows embedded in the obsidian canvas beneath.
2. **Specular Rim Lighting:** A continuous 1px outline (`border: 1px solid rgba(255, 255, 255, 0.1)`) mimics physical glass edges. Active or high-priority cards receive an asymmetric gradient stroke: transitioning from `rgba(255, 255, 255, 0.25)` at the top-left to `rgba(255, 255, 255, 0.02)` at the bottom-right.
3. **Ambient Drop Shadows:** Floated elements separate from the background using double-layer ambient diffusion: `box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.6), 0 0 1px 1px rgba(255, 255, 255, 0.05) inset`.
4. **Interactive Glows:** Focused and active elements emit subtle color-matched radial flares (`box-shadow: 0 0 20px -4px rgba(6, 182, 212, 0.35)`).

## Shapes

The design system embraces generous, organic curved contours that echo smooth molded crystal:

- Standard cards and floating panels use `rounded-2xl` (1rem / 16px).
- Major container viewports, hero analytics widgets, and modals step up to `rounded-3xl` (2rem / 32px).
- Interactive pills, status indicators, badges, and primary call-to-action buttons use full pill rounding (`rounded-full`) to contrast against the broad, architectural card geometry.

## Components

### Buttons
- **Primary:** Translucent cyan base (`background: rgba(6, 182, 212, 0.15)`), 1px border (`rgba(6, 182, 212, 0.4)`), text cyan-300, pill-shaped (`rounded-full`), with a subtle inner glow. Hover triggers `rgba(6, 182, 212, 0.25)` and a soft 12px outer blur.
- **Secondary / Glass:** Background `rgba(255, 255, 255, 0.04)`, border `1px solid rgba(255, 255, 255, 0.1)`, text zinc-200. Hover lifts to `rgba(255, 255, 255, 0.08)`.
- **Destructive:** Background `rgba(244, 63, 94, 0.12)`, border `rgba(244, 63, 94, 0.3)`, text rose-300.

### Cards & Panels
- Constructed with `background: rgba(255, 255, 255, 0.03)`, `backdrop-filter: blur(24px)`, `border: 1px solid rgba(255, 255, 255, 0.08)`, and `rounded-2xl`.
- Padding defaults to `space-lg` (1.5rem).
- Internal dividers inside cards are styled with hairline borders (`1px solid rgba(255, 255, 255, 0.05)`).

### Input Fields
- Dark recessed pill/rounded geometry: `background: rgba(0, 0, 0, 0.3)`, `border: 1px solid rgba(255, 255, 255, 0.1)`, `rounded-xl`.
- Focus state brings a sharp 1px border transition to `#06b6d4` coupled with a soft cyan ambient ring glow (`box-shadow: 0 0 12px rgba(6, 182, 212, 0.2)`).

### Badges & Chips
- Ultra-minimal, compact pill capsules (`rounded-full`, padding `0.25rem 0.75rem`).
- Positive (Emerald): `rgba(16, 185, 129, 0.1)` background, `rgba(16, 185, 129, 0.3)` border, `#34d399` text, accompanied by an optional 6px emerald pulsing dot.
- Critical (Rose): `rgba(244, 63, 94, 0.1)` background, `rgba(244, 63, 94, 0.3)` border, `#fb7185` text.
- Neutral/Info: `rgba(255, 255, 255, 0.06)` background, white text.

### Checkboxes & Radio Controls
- Custom custom-styled glass squares (`rounded-md`) and circles (`rounded-full`).
- Inactive: `border: 1px solid rgba(255, 255, 255, 0.2)`, `background: rgba(255, 255, 255, 0.02)`.
- Active: solid cyan fill with an obsidian checkmark or dot, accompanied by an 8px cyan ambient bloom.

### Data Tables & Lists
- Table headers use `label-sm` uppercase text with a bottom border of `rgba(255, 255, 255, 0.08)`.
- Table rows transition to `rgba(255, 255, 255, 0.04)` on hover, with smooth ease-out curves.