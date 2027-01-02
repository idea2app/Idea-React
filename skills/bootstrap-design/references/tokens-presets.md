# Bootstrap 6 Color and Shape Presets

These six presets translate current source colors and visual traits into OKLCH seeds. Values are approximate perceptual conversions organized for these scenarios, not pixel-perfect reproductions.

## Visual and source references

| Sample            | Live preview            | Source                  |
| ----------------- | ----------------------- | ----------------------- |
| Bootswatch themes | [Bootswatch gallery][1] | [v6 source][2]          |
| Tabler            | [Tabler 2.0 preview][3] | [v2-dev source][4]      |
| CoreUI            | [CoreUI template][5]    | [Source repository][6]  |
| AdminKit          | [AdminKit demo][7]      | [Source repository][8]  |
| Volt              | [Volt demo][9]          | [Source repository][10] |

Bootswatch v6's theme headers identify Bootstrap 6.0.0-alpha.2, and Tabler's v2-dev core package pins that version. CoreUI, AdminKit and Volt are Bootstrap 5 visual references; use their composition and material cues only. Do not copy their markup, selectors or JavaScript contracts into Bootstrap 6 work.

Variable names follow Bootstrap 6's native color roles: theme colors use `*-base`, `*-fg`, `*-bg`, `*-border` and `*-contrast`; page hierarchy uses `--bs-bg-*` and `--bs-fg-*`. Define complete background, foreground and theme roles for each color mode instead of replacing only the primary color.

Choose one preset as the baseline. Place its `:root` variables after Bootstrap styles; do not stack multiple complete presets. Color and form may be adjusted independently while preserving semantic roles. Check contrast for all text, interactive states and surface combinations.

## Luxury Editorial

**Style DNA:** Adapt Lux's near-black primary, brass-gold accent and cool neutral scale. Use a crisp sans-serif hierarchy with tracked uppercase headings, navigation and labels; let restrained linework carry the structure.

**Preserve:** Near-square corners, small amounts of brass, strong heading-to-body size contrast and fine separators instead of boxing every surface. Lux disables rounded defaults and emphasizes uppercase type with generous tracking.

**Avoid:** Replacing Lux's sans-serif hierarchy with an unrelated serif treatment, large metallic gradients, glass surfaces, glowing outlines, purple-blue gradients and heavy floating panels.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(21.8% 0 90);
    --bs-primary-fg: oklch(21.8% 0 90);
    --bs-primary-fg-emphasis: oklch(12% 0 0);
    --bs-primary-bg: oklch(21.8% 0 90);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 10%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 20%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(100% 0 0);
    --bs-secondary-base: oklch(76.5% 0.148 91);
    --bs-secondary-fg: oklch(45% 0.11 91);
    --bs-secondary-fg-emphasis: oklch(35% 0.09 91);
    --bs-secondary-bg: oklch(76.5% 0.148 91);
    --bs-secondary-bg-subtle: color-mix(in oklch, var(--bs-secondary-base) 9%, var(--bs-bg-body));
    --bs-secondary-bg-muted: color-mix(in oklch, var(--bs-secondary-base) 18%, var(--bs-bg-body));
    --bs-secondary-border: color-mix(in oklch, var(--bs-secondary-base) 45%, var(--bs-bg-body));
    --bs-secondary-focus-ring: color-mix(in oklch, var(--bs-secondary-base) 50%, var(--bs-bg-body));
    --bs-secondary-contrast: oklch(18% 0.01 70);
    --bs-bg-body: oklch(100% 0 0);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(97.6% 0.002 248);
    --bs-bg-3: oklch(95.5% 0.003 248);
    --bs-fg-body: oklch(46.1% 0.007 240);
    --bs-fg-1: oklch(21.8% 0 90);
    --bs-fg-2: oklch(46.1% 0.007 240);
    --bs-fg-3: oklch(65% 0.01 245);
    --bs-border-color: oklch(83% 0.004 245);
    --bs-link-color: oklch(45% 0.11 91);
    --bs-link-hover-color: oklch(35% 0.09 91);
    --bs-body-font-family: 'Nunito Sans', 'Segoe UI', sans-serif;
    --bs-radius-5: 0;
    --bs-radius-7: 0;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 2px oklch(22% 0 0 / 0.06);
}
```

## Neo-Brutalism

**Style DNA:** A Brite-inspired acid-lime accent with stark black-and-white contrast. Keep composition direct, outlines visible and emphasis blocks poster-like. Use a heavy sans serif; short headlines should stand out more than explanatory copy.

**Preserve:** Brite's modest 0.375rem corners, dark 2px outlines, crisp 3px offset shadows, lime reserved for a few focal points and readable black text on bright blocks.

**Avoid:** Soft frosted glass, low-contrast gray rules, gradients, purple-blue tech glow, overly rounded pill surfaces and decorative cards with no information purpose.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(84.4% 0.205 129);
    --bs-primary-fg: oklch(36% 0.13 130);
    --bs-primary-fg-emphasis: oklch(28% 0.11 130);
    --bs-primary-bg: oklch(84.4% 0.205 129);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 12%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 24%, var(--bs-bg-body));
    --bs-primary-border: oklch(17.3% 0 90);
    --bs-primary-focus-ring: oklch(55% 0.16 130);
    --bs-primary-contrast: oklch(17.3% 0 90);
    --bs-secondary-base: oklch(17.3% 0 90);
    --bs-secondary-fg: oklch(17.3% 0 90);
    --bs-secondary-fg-emphasis: oklch(8% 0 0);
    --bs-secondary-bg: oklch(17.3% 0 90);
    --bs-secondary-bg-subtle: oklch(100% 0 0);
    --bs-secondary-bg-muted: oklch(92% 0.01 100);
    --bs-secondary-border: oklch(17.3% 0 90);
    --bs-secondary-focus-ring: oklch(42% 0.02 0);
    --bs-secondary-contrast: oklch(100% 0 0);
    --bs-bg-body: oklch(99.6% 0.009 100);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(93% 0.02 130);
    --bs-bg-3: oklch(88% 0.04 130);
    --bs-fg-body: oklch(17.3% 0 90);
    --bs-fg-1: oklch(17.3% 0 90);
    --bs-fg-2: oklch(36% 0 0);
    --bs-fg-3: oklch(44% 0 0);
    --bs-border-color: oklch(17.3% 0 90);
    --bs-link-color: oklch(17.3% 0 90);
    --bs-link-hover-color: oklch(36% 0.13 130);
    --bs-body-font-family: Arial, sans-serif;
    --bs-radius-5: 0.375rem;
    --bs-radius-7: 0.375rem;
    --bs-border-width: 2px;
    --bs-box-shadow: 3px 3px 0 oklch(17.3% 0 90);
}
```

## Minimal Modern

**Style DNA:** Use Zephyr's vivid blue, Inter typography and restrained pale-gray surfaces. Distinguish information through grid, whitespace, type scale and subtle hierarchy rather than layered decoration.

**Preserve:** Small-to-medium radii, fine cool-gray boundaries, low-intensity shadows, generous whitespace and a clear scale for headings, body copy and supporting information.

**Avoid:** Large glass surfaces, purple-blue gradients, neon glow, heavy outlines, decorative charts with no function and a different accent color in every section.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(52.8% 0.217 267);
    --bs-primary-fg: oklch(42% 0.19 267);
    --bs-primary-fg-emphasis: oklch(34% 0.16 267);
    --bs-primary-bg: oklch(52.8% 0.217 267);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 9%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 18%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(100% 0 0);
    --bs-secondary-base: oklch(43% 0.03 250);
    --bs-secondary-fg: oklch(40% 0.03 250);
    --bs-secondary-fg-emphasis: oklch(30% 0.03 250);
    --bs-secondary-bg: oklch(94% 0.01 255);
    --bs-secondary-bg-subtle: oklch(96% 0.006 255);
    --bs-secondary-bg-muted: oklch(90% 0.012 255);
    --bs-secondary-border: oklch(82% 0.015 255);
    --bs-secondary-focus-ring: oklch(72% 0.04 255);
    --bs-secondary-contrast: oklch(25% 0.025 255);
    --bs-bg-body: oklch(98% 0.004 250);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(95% 0.01 255);
    --bs-bg-3: oklch(91% 0.012 255);
    --bs-fg-body: oklch(25% 0.025 255);
    --bs-fg-1: oklch(34% 0.025 255);
    --bs-fg-2: oklch(43% 0.03 250);
    --bs-fg-3: oklch(50% 0.025 250);
    --bs-border-color: oklch(91% 0.012 255);
    --bs-link-color: oklch(42% 0.19 267);
    --bs-link-hover-color: oklch(34% 0.16 267);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.625rem;
    --bs-radius-7: 0.625rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 3px oklch(0% 0 0 / 0.1), 0 1px 2px oklch(0% 0 0 / 0.06);
}
```

## Warm Paper

**Style DNA:** Extend Journal's coral accent and compact headlines with Clean Blog's serif long-form body copy. Use an unbleached-paper background and warm colors while keeping text dark.

**Preserve:** Readable paper-and-ink contrast, warm rather than ashen separators, serif body copy, deliberate paragraph rhythm and a small amount of coral for links or emphasis.

**Avoid:** A cold pure-white interface, fluorescent colors, heavy shadows, frosted glass, purple-blue gradients and reducing body-text contrast for a vintage effect.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(67.7% 0.163 24);
    --bs-primary-fg: oklch(48% 0.14 25);
    --bs-primary-fg-emphasis: oklch(39% 0.13 25);
    --bs-primary-bg: oklch(67.7% 0.163 24);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 10%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 20%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(22% 0.02 25);
    --bs-secondary-base: oklch(38% 0.025 65);
    --bs-secondary-fg: oklch(38% 0.025 65);
    --bs-secondary-fg-emphasis: oklch(28% 0.025 65);
    --bs-secondary-bg: oklch(87% 0.03 78);
    --bs-secondary-bg-subtle: oklch(99% 0.009 85);
    --bs-secondary-bg-muted: oklch(93% 0.025 82);
    --bs-secondary-border: oklch(80% 0.03 78);
    --bs-secondary-focus-ring: oklch(68% 0.04 65);
    --bs-secondary-contrast: oklch(25% 0.02 65);
    --bs-bg-body: oklch(97% 0.018 85);
    --bs-bg-1: oklch(99% 0.009 85);
    --bs-bg-2: oklch(93% 0.025 82);
    --bs-bg-3: oklch(88% 0.03 78);
    --bs-fg-body: oklch(30% 0.025 65);
    --bs-fg-1: oklch(36% 0.025 65);
    --bs-fg-2: oklch(42% 0.025 65);
    --bs-fg-3: oklch(49% 0.025 65);
    --bs-border-color: oklch(87% 0.03 78);
    --bs-link-color: oklch(48% 0.14 25);
    --bs-link-hover-color: oklch(39% 0.13 25);
    --bs-body-font-family: Lora, Georgia, serif;
    --bs-radius-5: 0.25rem;
    --bs-radius-7: 0.25rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 2px 8px oklch(36% 0.03 70 / 0.06);
}
```

## Deep Dark

**Style DNA:** Combine Lux's near-black neutrals with the precise separators of a dashboard product. Build dark-surface hierarchy through lightness differences; use muted blue-gray only for orientation and interaction.

**Preserve:** Dark mode, light body text on dark surfaces, layered surfaces slightly brighter than the background, visible boundaries and at least one prominent focal color.

**Avoid:** Using pure black for every layer, low-contrast gray text, full-screen gradients, fluorescent outlines, glass overlays and using shadows instead of structural separators.

```css
:root {
    color-scheme: dark;
    --bs-primary-base: oklch(69% 0.075 228);
    --bs-primary-fg: oklch(78% 0.075 225);
    --bs-primary-fg-emphasis: oklch(86% 0.065 220);
    --bs-primary-bg: oklch(43% 0.06 228);
    --bs-primary-bg-subtle: oklch(25% 0.025 230);
    --bs-primary-bg-muted: oklch(31% 0.035 230);
    --bs-primary-border: oklch(49% 0.055 228);
    --bs-primary-focus-ring: oklch(61% 0.065 228);
    --bs-primary-contrast: oklch(98% 0.006 250);
    --bs-secondary-base: oklch(72% 0.018 250);
    --bs-secondary-fg: oklch(76% 0.018 250);
    --bs-secondary-fg-emphasis: oklch(88% 0.012 250);
    --bs-secondary-bg: oklch(34% 0.012 250);
    --bs-secondary-bg-subtle: oklch(23% 0.013 255);
    --bs-secondary-bg-muted: oklch(29% 0.014 255);
    --bs-secondary-border: oklch(43% 0.015 250);
    --bs-secondary-focus-ring: oklch(57% 0.02 250);
    --bs-secondary-contrast: oklch(98% 0.006 250);
    --bs-bg-body: oklch(18% 0.012 255);
    --bs-bg-1: oklch(22% 0.013 255);
    --bs-bg-2: oklch(27% 0.014 255);
    --bs-bg-3: oklch(32% 0.014 255);
    --bs-fg-body: oklch(91% 0.008 250);
    --bs-fg-1: oklch(84% 0.012 250);
    --bs-fg-2: oklch(74% 0.018 250);
    --bs-fg-3: oklch(66% 0.018 250);
    --bs-border-color: oklch(34% 0.01 248);
    --bs-link-color: oklch(78% 0.075 225);
    --bs-link-hover-color: oklch(86% 0.065 220);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.5rem;
    --bs-radius-7: 0.5rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 10px 28px oklch(0% 0 0 / 0.28);
}
```

## Clean Business

**Style DNA:** Combine Flatly's deep blue-gray and teal accent with Tabler's dense neutral hierarchy and AdminKit's clear data surfaces. Prioritize a stable, legible and scannable interface.

**Preserve:** Medium radii, light but distinct boundaries, separation between the pale workspace and white content surfaces, restrained shadows and compact but readable type in dense data regions.

**Avoid:** Large saturated backgrounds, gradient KPI cards, floating glass panels, overdecorated charts and giving every state a different vivid color.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(35.6% 0.039 249);
    --bs-primary-fg: oklch(49% 0.14 256);
    --bs-primary-fg-emphasis: oklch(39% 0.12 256);
    --bs-primary-bg: oklch(35.6% 0.039 249);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 9%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 18%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 35%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(100% 0 0);
    --bs-secondary-base: oklch(71.1% 0.131 174);
    --bs-secondary-fg: oklch(43% 0.09 174);
    --bs-secondary-fg-emphasis: oklch(34% 0.075 174);
    --bs-secondary-bg: oklch(71.1% 0.131 174);
    --bs-secondary-bg-subtle: color-mix(in oklch, var(--bs-secondary-base) 12%, var(--bs-bg-body));
    --bs-secondary-bg-muted: color-mix(in oklch, var(--bs-secondary-base) 22%, var(--bs-bg-body));
    --bs-secondary-border: color-mix(in oklch, var(--bs-secondary-base) 42%, var(--bs-bg-body));
    --bs-secondary-focus-ring: color-mix(in oklch, var(--bs-secondary-base) 50%, var(--bs-bg-body));
    --bs-secondary-contrast: oklch(22% 0.025 174);
    --bs-bg-body: oklch(97.6% 0.006 265);
    --bs-bg-1: oklch(100% 0 0);
    --bs-bg-2: oklch(94% 0.009 255);
    --bs-bg-3: oklch(91% 0.012 255);
    --bs-fg-body: oklch(29% 0.025 250);
    --bs-fg-1: oklch(36% 0.025 250);
    --bs-fg-2: oklch(44% 0.025 250);
    --bs-fg-3: oklch(51% 0.025 250);
    --bs-border-color: oklch(89% 0.012 255);
    --bs-link-color: oklch(43% 0.14 256);
    --bs-link-hover-color: oklch(34% 0.12 256);
    --bs-body-font-family: Inter, 'Segoe UI', sans-serif;
    --bs-radius-5: 0.5rem;
    --bs-radius-7: 0.5rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 3px oklch(25% 0.02 250 / 0.08);
}
```

## Theme composition and validation

- Choose a light or dark mode first, then choose the primary color. In dark mode, define body text, secondary surfaces, borders, links and focus colors separately; do not merely replace a light theme's pale background with a dark one.
- Adjust form variables independently from color. After changing the primary color, recheck its relationship to text, links, status messaging and chart colors.
- For page-local theming, override only the needed `--bs-*` variables on the relevant region root. Do not contaminate global semantic colors or bypass Bootstrap's color system with a second component-color scheme.
- Treat font names as candidates. If a font is not loaded by the project, keep system fallbacks and do not make the page depend on an undeclared remote font.

[1]: https://bootswatch.com/
[2]: https://github.com/thomaspark/bootswatch/tree/v6
[3]: https://tabler.io/admin-template/preview
[4]: https://github.com/tabler/tabler/tree/v2-dev
[5]: https://coreui.io/product/free-bootstrap-admin-template/
[6]: https://github.com/coreui/coreui-free-bootstrap-admin-template
[7]: https://demo.adminkit.io/
[8]: https://github.com/adminkit/adminkit
[9]: https://demo.themesberg.com/volt/
[10]: https://github.com/themesberg/volt-bootstrap-5-dashboard
