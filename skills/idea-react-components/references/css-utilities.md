# Bootstrap 6 CSS Utilities in Idea React

Use Bootstrap's prebuilt CSS utilities as small, composable style choices on native HTML and on Idea React wrappers. This follows the utility-first workflow of applying styles close to the element they affect, while using Bootstrap's own utility vocabulary and Idea React's component APIs. Do not use Tailwind CSS syntax or add Tailwind to the project.

## Where utility classes belong

- On native semantic HTML, pass Bootstrap utility classes through React's `className` attribute.
- On an Idea React wrapper, pass classes through its documented `className` prop when supported. The prop usually styles the public root; use documented compound parts to style internal regions.
- Keep behavior and semantics in the component API. Use utilities for layout, spacing, alignment, typography, surfaces and responsive presentation.
- Prefer `Container`, `Row`, `Col`, `Grid` and `GridItem` for their corresponding layout abstractions. Use utility classes to refine those structures rather than rebuilding component behavior.

```tsx
import { Button, Card, CardBody, CardTitle, Col, Container, Row } from 'idea-react';

export function FeatureSection() {
    return (
        <Container className="py-5">
            <Row className="g-4">
                <Col xs={12} md={6}>
                    <Card as="article" className="h-100">
                        <CardBody className="d-flex flex-column gap-3 p-4">
                            <CardTitle as="h2" className="h4">
                                A focused workspace
                            </CardTitle>
                            <p className="fg-2 mb-0">
                                Keep the next step visible without crowding the page.
                            </p>
                            <Button variant="solid" theme="primary" className="mt-auto">
                                Explore the workflow
                            </Button>
                        </CardBody>
                    </Card>
                </Col>
                <Col xs={12} md={6}>
                    <section className="d-flex flex-column gap-3 md:flex-row md:align-items-center">
                        <h2 className="h4 mb-0">Responsive utility composition</h2>
                        <p className="fg-2 mb-0">
                            Use a base layout, then add a documented breakpoint variant.
                        </p>
                    </section>
                </Col>
            </Row>
        </Container>
    );
}
```

## Composition rules

- Build from supported utility classes for display, flexbox, grid, spacing, sizing, alignment, typography, borders, color roles and visibility. Consult the current Bootstrap documentation for exact names and values.
- Bootstrap 6 responsive variants use prefix syntax and are mobile-first: an unprefixed utility sets the base behavior; a documented breakpoint prefix changes it at that breakpoint and above. Do not infer breakpoints from older Bootstrap releases.
- Use responsive variants only where the layout actually changes. Keep the base reading and interaction order meaningful at narrow widths.
- State variants such as hover or focus exist only for utility groups that generate them. Verify the specific utility in the current docs instead of assuming every utility supports every state.
- Prefer spacing and `gap` utilities for static layout. Use `style` for genuinely dynamic values; use a page-local CSS Module for design rules that do not map cleanly to the utility system.
- Remove redundant utilities and avoid using utility classes to encode behavior, state, accessibility or component variants that belong in React props.
- Do not use inline event logic, dynamic CSS class generation with unsupported values, or `!important` to force an unverified utility into effect.

## Component boundary

Use Idea React's public component whenever a Bootstrap component has a wrapper in the package. Do not put upstream component classes on native tags, and do not imitate wrapper output with class strings. For plain content and layout, semantic HTML with Bootstrap CSS utilities is appropriate.

For example, use the package's `Button` API for an actionable button, then apply supported layout utilities through `className`. Do not replace it with a native button styled to mimic an upstream Bootstrap component. For an ordinary page region that has no component behavior, use a semantic native element and the needed utilities.

## Verify

- Check every utility and responsive/state variant against the installed Bootstrap version and its official documentation.
- Check that responsive layouts preserve content order, avoid horizontal overflow and keep controls usable.
- Verify contrast, keyboard focus and color-mode behavior; utilities do not guarantee accessibility by themselves.
- Check whether a component's `className` reaches the intended root. For compound wrappers, style the documented subcomponent rather than assuming a parent's class reaches descendants.

## References

- [Bootstrap layout utilities][1]
- [Bootstrap utility API][2] (for generating or customizing utilities in Bootstrap itself; not a guide to every utility class)
- [Bootstrap color system Skill][3]
- [Tailwind CSS utility-first concepts][4] (inspiration for colocated, composable styling; do not copy Tailwind syntax or add Tailwind dependencies)

[1]: https://getbootstrap.com/docs/6.0/layout/utilities/
[2]: https://getbootstrap.com/docs/6.0/utilities/api/
[3]: https://github.com/twbs/bootstrap/tree/main/skills/bootstrap-color-system
[4]: https://tailwindcss.com/docs/utility-first
