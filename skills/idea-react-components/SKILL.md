---
name: idea-react-components
description: Use when building or styling a React interface with the Idea React package, selecting its public components, or composing Bootstrap 6 CSS utilities on native HTML and Idea React wrappers.
---

# Idea React Components and CSS Utilities

Build interfaces with Idea React's public React components and Bootstrap 6 CSS utilities. Use this Skill together with the package's current API documentation; never guess a component's props or behavior from upstream Bootstrap documentation.

## Workflow

1. Read [the public component catalog][1] and choose the closest semantic component family.
2. Verify the selected component's current props, composition pattern and behavior in the package API reference or its component guide. In this repository, follow nearby imports and examples.
3. Use Idea React wrappers for Bootstrap component behavior and appearance. Use native HTML for semantic content and page regions, styled with supported CSS utilities.
4. Read [the CSS utility guide][2] when adding or changing utility classes. Confirm class names and variants in the installed Bootstrap 6 documentation.
5. Test responsive layouts, keyboard interaction, focus visibility and relevant light/dark themes.

## Required practices

- Import from the public `idea-react` entry point in consumer code. In this repository, follow nearby public barrel imports such as `source/Base`, `source/Form`, `source/Layout` or `source/Extension`.
- For interface patterns that have a public Idea React component, use that wrapper instead of recreating the Bootstrap component in native markup. Never attach upstream Bootstrap component classes to native elements or wrappers; do not bypass the component library to reproduce upstream component styling.
- Bootstrap CSS utility classes are allowed. Compose them directly in `className` on native HTML and on Idea React components whose public props accept `className`.
- Use `Container`, `Row` and `Col` for the responsive page grid; use `Grid` and `GridItem` when CSS Grid is the intended model. Prefer the public `Stack` helper for a simple one-direction stack.
- Prefer a component's documented semantic props (`as`, variants, state and behavior) over styling its root to imitate another component.
- Use `as` only where the component documents polymorphic roots. Preserve the target element's native behavior, accessibility and required props.
- `className` styles the component's documented root, not necessarily every internal element. Check the API for compound, fragment-root or multi-root components before expecting a utility to style an inner part.
- Use `Icon` for icons. Keep accessible names on icon-only controls.
- Do not add Tailwind CSS, Tailwind class names, a Tailwind configuration, or Tailwind plugins to this project.
- Do not invent utility names, component props, variants or subcomponents. If the installed package and documentation disagree, trust the local package types and report the discrepancy.

## Choose the right reference

- For the complete exported component inventory and where to learn each API, read [Public components][1].
- For utility-first composition on native HTML and Idea React wrappers, read [Bootstrap 6 CSS utilities][2].
- For visual direction before implementation, use the [Bootstrap design Skill][3].
- For Bootstrap component or color-system implementation details, load the official `bootstrap-component` and `bootstrap-color-system` Skills. This Skill complements those Skills; it does not replace them.

[1]: ./references/components.md
[2]: ./references/css-utilities.md
[3]: ../bootstrap-design/SKILL.md
