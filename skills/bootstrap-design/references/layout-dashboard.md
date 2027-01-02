# Dashboard and Data Console Blueprint

This blueprint distills the dense, neutral interface and OKLCH variables of [Tabler][1], the metric cards and analytical tables of [AdminKit][2], and the grouped side navigation and top toolbar of [Volt][3]. It describes page responsibilities and arrangement, not component class names; defer elements and responsive prefixes to Bootstrap 6's official Skill.

## Application shell

1. **Side navigation:** On desktop, use a fixed-width vertical primary navigation for the brand, groups, current location and infrequent settings. Keep group labels short; communicate the active location with text, icon and background contrast. Limit nested navigation to two levels.
2. **Top toolbar:** Put search, notifications, help or account entry points above the main workspace. Keep frequent global actions together instead of mixing them with page-level actions.
3. **Workspace:** Start with the page title, brief context and primary action. Then show data in the order “metric summary → trend or distribution → detail table,” giving the conclusion before the details.
4. **Narrow navigation:** Convert the side navigation to an accessible overlay or collapsible region with a visible close path. Let the workspace use the available width and collapse toolbar items by priority.

## Metrics and charts

- A metric summary usually has three or four adjacent cards. Give each one value, a short label and, optionally, a trend with its time range. Do not crowd a card with explanatory copy, a sparkline and several percentages.
- Lead the trend area with the primary time series, followed by one or two explanatory distributions. Name the metric and time range. Make color consistent with the legend and never rely on color alone to distinguish categories.
- An AdminKit-inspired data card can use a restrained white surface with a subtle border or shadow. A Tabler-inspired page can reduce decoration further and use consistent spacing and clear separators to preserve density.
- Charts should provide meaningful data summaries on hover or through keyboard-accessible content. Give explicit states for no data, load failure and empty filters.

## Data tables

- First explain the table's data scope in its heading area, then provide search, filters and primary bulk actions. Separate destructive actions from routine browsing.
- By default, show only fields needed for the current decision. Align numeric columns, control wrapping for long text, and express status with both a label and semantic color.
- On desktop, compact row height and text around 14px can work; do not compress content until it is difficult to click or scan. On narrow screens, keep key columns and move secondary fields into detail rows or a record view.
- For large datasets, provide stable sorting, pagination and a total count. Test the boundaries of scroll regions, sticky-header behavior and keyboard focus.
- Explain the cause and next step in empty states. State why an action is unavailable instead of showing only a gray icon.

## Scoped theming

- Let the global theme define body text, surfaces, borders and semantic states. If a sidebar, highlighted metric or business region needs a different character, override only the relevant `--bs-*` variables on that region's root.
- Keep each semantic variable consistent across the site. For a dark sidebar, recheck navigation text, active state, separators and focus visibility; do not replace global roles with local brand colors.
- Keep color mode, brand accent and page density independent. Switching themes must not change the number of metric cards, navigation depth or table field order.
- For a dark workspace, define the base surface, content surface, secondary surface, borders, body text and secondary text separately. Do not merely turn a white background dark.

## Checklist

- Are the current location, primary action and global navigation immediately recognizable?
- Do metrics and charts identify their time range, units and trend meaning?
- Does the table remain readable, scrollable and keyboard-operable with realistic data volume?
- Is local emphasis scoped? Are status colors paired with text or an icon?
- Does the narrow layout prioritize tasks instead of squeezing panels into a miniature desktop?

[1]: https://github.com/tabler/tabler
[2]: https://github.com/adminkit/adminkit
[3]: https://github.com/themesberg/volt-bootstrap-5-dashboard
