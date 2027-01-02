---
name: bootstrap-design
description: Use when planning a scenario-specific visual direction or page blueprint for a Bootstrap 6 marketing site, SaaS landing page, dashboard, blog, documentation site, or distinctive brand experience. Pair with the official bootstrap-component and bootstrap-color-system Skills before implementing final code.
---

# Bootstrap 6 Scenario Design

Turn a product brief into a practical Style DNA and Layout Blueprint. Do not copy template source or invent Bootstrap APIs. Identify the page's primary job first, then load the matching reference.

## Route by page goal

| Page goal                                                                         | Required references                                                       |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Company site, marketing page, product overview, lead-generation or sign-up page   | [Landing layouts][1] and [token presets][2]                               |
| SaaS, admin system, operations console or analytics dashboard                     | [Dashboard layouts][3] and [token presets][2]                             |
| Blog, news, long-form article, help center or reading-focused documentation       | [Editorial layouts][4] and [token presets][2]                             |
| Strong brand expression, editorial style, neo-brutalism or a user-specified theme | [Token presets][2], plus the layout reference for the page's primary task |

When a request spans several page types, choose the main layout by its primary task and treat other needs as secondary sections. Do not combine a marketing page, dashboard and article into one generic template. A distinctive style changes color, type, material and rhythm; it does not replace information architecture.

## Workflow

1. Identify the scenario, audience, primary action, content density, brand character and light/dark mode requirements.
2. Read the routed layout and token references. Select one main style; add a secondary accent only when the brief requires it. Do not combine conflicting surface treatments.
3. Define the **Style DNA**: mood and brand keywords, color roles, typography contrast, radii, borders, shadows, image treatment and anti-generic constraints.
4. Define the **Layout Blueprint** from top to bottom: each region's purpose, hierarchy, alignment, density and intended narrow-screen reflow. Describe layout in plain language, not Bootstrap class names.
5. Identify semantic components and color roles without guessing markup, breakpoints or class names. Defer those implementation choices to Bootstrap 6's official Skills.

## Implementation constraints

- For final code, pair with the official `bootstrap-component` and `bootstrap-color-system` Skills. The component Skill owns component markup and responsive implementation; the color-system Skill owns semantic colors, state colors and contrast review.
- Read and follow those Skills' current APIs. If either is unavailable, deliver the design specification only; do not guess Bootstrap implementation details.
- Express theme colors with Bootstrap 6 `--bs-*` custom properties and use `oklch()` seed colors. Put a page-wide preset at `:root`; scope component-level restyling to the relevant region.
- Treat layout, component purpose, color theme and color mode as independent decisions. Do not use gradients, translucent overlays or shadows as substitutes for a coherent theme.
- Never copy source-template class names, JavaScript attributes or source code. Do not emit legacy Bootstrap syntax. Describe layouts in plain language and leave tags and responsive prefixes to the official Bootstrap Skill.
- Treat preset values as starting points, not accessibility guarantees. Verify text, controls, borders and status combinations with the official color-system Skill.

## Recommended output

```text
Style DNA
- Style and mood:
- Color roles and selected preset:
- Typography and size contrast:
- Surface, radius, border and shadow:
- Details that must remain:
- Patterns to avoid:

Layout Blueprint
1. Page regions and responsibilities
2. Desktop hierarchy and alignment
3. Narrow-screen reflow and content priority
4. Semantic component inventory (implement with the official component Skill)
5. Color and contrast checks (verify with the official color-system Skill)
```

## Template calibration

- Use the repository's [scenario template gallery][5] to check whether a preset survives in a real page. Choose the closest matching template; do not treat it as source code to copy.
- Preview at wide and narrow viewport sizes. Compare color roles, typography contrast, radius and border weight, shadows, content width and information density with the source-inspired design traits.
- If a template fails to express its promised material or rhythm, update the matching reference and template together. Recheck other presets and Bootstrap 6 syntax after changes.
- Templates exist to validate design choices. Do not copy source-template code, class names or JavaScript attributes, or distort Bootstrap 6 component APIs for pixel matching.

[1]: ./references/layout-landing.md
[2]: ./references/tokens-presets.md
[3]: ./references/layout-dashboard.md
[4]: ./references/layout-editorial.md
[5]: ../../document/app/templates/
