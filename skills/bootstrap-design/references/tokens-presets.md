# Bootstrap 6 Color and Shape Presets

These six presets translate the Lux, Journal, Brite, Zephyr and Flatly variables from [Bootswatch][1], plus the dashboard color, typography, radius and shadow traits of [Tabler][2], [Volt][3] and [AdminKit][4], into OKLCH seeds. Values are approximate perceptual conversions organized for these scenarios, not pixel-perfect reproductions.

Variable names follow Bootstrap 6's native color roles: theme colors use `*-base`, `*-fg`, `*-bg`, `*-border` and `*-contrast`; page hierarchy uses `--bs-bg-*` and `--bs-fg-*`. Define complete background, foreground and theme roles for each color mode instead of replacing only the primary color.

Choose one preset as the baseline. Place its `:root` variables after Bootstrap styles; do not stack multiple complete presets. Color and form may be adjusted independently while preserving semantic roles. Check contrast for all text, interactive states and surface combinations.

## Luxury Editorial

**Style DNA:** Ink black, bone white and a restrained brass accent. Use high-contrast serif headlines and give body copy room to breathe. The direction draws on Lux's near-black neutrals, editorial heading hierarchy and Volt's warm-gold accents.

**Preserve:** Fine borders, tiny near-square radii, strong headline-to-body size contrast and a small amount of gold for guidance rather than large background areas.

**Avoid:** Large metallic gradients, glass surfaces, glowing outlines, purple-blue gradients and turning every content card into a heavy floating panel.

```css
:root {
    color-scheme: light;
    --bs-primary-base: oklch(66% 0.09 77);
    --bs-primary-fg: oklch(43% 0.055 65);
    --bs-primary-fg-emphasis: oklch(34% 0.05 65);
    --bs-primary-bg: oklch(66% 0.09 77);
    --bs-primary-bg-subtle: color-mix(in oklch, var(--bs-primary-base) 10%, var(--bs-bg-body));
    --bs-primary-bg-muted: color-mix(in oklch, var(--bs-primary-base) 20%, var(--bs-bg-body));
    --bs-primary-border: color-mix(in oklch, var(--bs-primary-base) 42%, var(--bs-bg-body));
    --bs-primary-focus-ring: color-mix(in oklch, var(--bs-primary-base) 50%, var(--bs-bg-body));
    --bs-primary-contrast: oklch(18% 0.01 70);
    --bs-secondary-base: oklch(54% 0.07 78);
    --bs-secondary-fg: oklch(42% 0.055 70);
    --bs-secondary-fg-emphasis: oklch(32% 0.045 70);
    --bs-secondary-bg: oklch(54% 0.07 78);
    --bs-secondary-bg-subtle: color-mix(in oklch, var(--bs-secondary-base) 9%, var(--bs-bg-body));
    --bs-secondary-bg-muted: color-mix(in oklch, var(--bs-secondary-base) 18%, var(--bs-bg-body));
    --bs-secondary-border: color-mix(in oklch, var(--bs-secondary-base) 45%, var(--bs-bg-body));
    --bs-secondary-focus-ring: color-mix(in oklch, var(--bs-secondary-base) 50%, var(--bs-bg-body));
    --bs-secondary-contrast: oklch(18% 0.01 70);
    --bs-bg-body: oklch(96% 0.018 83);
    --bs-bg-1: oklch(99% 0.008 88);
    --bs-bg-2: oklch(92% 0.022 82);
    --bs-bg-3: oklch(88% 0.025 78);
    --bs-fg-body: oklch(25% 0.012 70);
    --bs-fg-1: oklch(34% 0.012 70);
    --bs-fg-2: oklch(42% 0.018 70);
    --bs-fg-3: oklch(48% 0.02 70);
    --bs-border-color: oklch(85% 0.025 78);
    --bs-link-color: oklch(43% 0.055 65);
    --bs-link-hover-color: oklch(34% 0.05 65);
    --bs-body-font-family: 'DM Sans', Arial, sans-serif;
    --bs-radius-5: 0.125rem;
    --bs-radius-7: 0.125rem;
    --bs-border-width: 1px;
    --bs-box-shadow: 0 1px 2px oklch(25% 0.012 70 / 0.06);
}
```

## Neo-Brutalism

**Style DNA:** A Brite-inspired acid-lime accent with stark black-and-white contrast. Keep composition direct, outlines visible and emphasis blocks poster-like. Use a heavy sans serif; short headlines should stand out more than explanatory copy.

**Preserve:** Square or nearly square corners, dark borders of at least 2px, crisp solid shadows, lime reserved for a few focal points and readable black text on bright blocks.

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
    --bs-radius-5: 0;
    --bs-radius-7: 0;
    --bs-border-width: 2px;
    --bs-box-shadow: 4px 4px 0 oklch(17.3% 0 90);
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
    --bs-box-shadow: 0 10px 30px oklch(28% 0.04 267 / 0.08);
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

[1]: https://github.com/thomaspark/bootswatch
[2]: https://github.com/tabler/tabler
[3]: https://github.com/themesberg/volt-bootstrap-5-dashboard
[4]: https://github.com/adminkit/adminkit
