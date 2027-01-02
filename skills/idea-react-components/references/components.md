# Idea React Public Component Catalog

Idea React's public entry point re-exports its `Base`, `Content`, `Extension`, `Form`, `Helper` and `Layout` modules. The catalog below covers the component families in those public barrels. Read the package API reference or matching component guide for exact props, required child structure, events, polymorphic behavior and limitations before using a component.

## Bootstrap component wrappers

| Family       | Public components                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Accordion    | `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionBody`, `AccordionToggle`                                                                                |
| Alert        | `Alert`, `AlertHeading`, `AlertLink`                                                                                                                               |
| Avatar       | `Avatar`, `AvatarImage`, `AvatarStack`                                                                                                                             |
| Badge        | `Badge`                                                                                                                                                            |
| Breadcrumb   | `Breadcrumb`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbDivider`                                                                                              |
| Button       | `Button`, `ButtonInput`                                                                                                                                            |
| Button group | `ButtonGroup`, `ButtonToolbar`, `ToggleButton`                                                                                                                     |
| Card         | `Card`, `CardGroup`, `CardImage`, `CardImageOverlay`, `CardHeader`, `CardBody`, `CardTitle`, `CardSubtitle`, `CardText`, `CardFooter`                              |
| Carousel     | `Carousel`, `CarouselSlide`                                                                                                                                        |
| Close button | `CloseButton`                                                                                                                                                      |
| Collapse     | `Collapse`, `CollapseToggle`                                                                                                                                       |
| Dialog       | `Dialog`, `DialogHeader`, `DialogTitle`, `DialogBody`, `DialogFooter`                                                                                              |
| Drawer       | `Drawer`, `DrawerHeader`, `DrawerTitle`, `DrawerBody`, `DrawerFooter`                                                                                              |
| Fade         | `Fade`                                                                                                                                                             |
| List group   | `ListGroup`, `ListGroupItem`                                                                                                                                       |
| Menu         | `Menu`, `MenuItem`, `MenuPanel`, `MenuItemIcon`, `MenuItemCheck`, `MenuText`, `MenuHeader`, `MenuDivider`, `MenuItemContent`, `MenuItemDescription`, `MenuSubmenu` |
| Navigation   | `Nav`, `NavItem`, `NavLink`, `Navbar`, `NavbarBrand`, `NavbarNav`, `NavbarText`, `NavbarToggler`, `NavOverflow`                                                    |
| Pagination   | `Pagination`, `PageItem`, `PageLink`, `PageText`                                                                                                                   |
| Placeholder  | `Placeholder`, `PlaceholderButton`                                                                                                                                 |
| Popover      | `Popover`                                                                                                                                                          |
| Progress     | `Progress`, `ProgressStack`                                                                                                                                        |
| Scrollspy    | `ScrollSpy`                                                                                                                                                        |
| Spinner      | `Spinner`, `SpinnerIcon`                                                                                                                                           |
| Stepper      | `Stepper`, `StepperNav`, `StepperItem`, `StepperLink`, `StepperButton`, `StepperOverflow`                                                                          |
| Tabs         | `Tab`, `Tabs`                                                                                                                                                      |
| Toast system | `ToastContainer`, `ToastItem`, `ToastHeader`, `ToastBody`, `Toast` (manager)                                                                                       |
| Toggler      | `Toggler`                                                                                                                                                          |
| Tooltip      | `Tooltip`                                                                                                                                                          |

## Forms

| Family             | Public components                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Form structure     | `Form`, `FormField`, `FormGroup`, `FormFieldContent`, `FormLabel`, `FormLegend`                                                                                                                       |
| Native controls    | `FormControl`, `FormTextArea`, `FormSelect`, `FormRange`, `FormCheck`, `Checkbox`, `Radio`, `FormSwitch`                                                                                              |
| Supporting text    | `FormText`, `FormFeedback`, `FormFloatingLabel`                                                                                                                                                       |
| Input composition  | `InputGroup`, `InputGroupText`, `InputGroupButton`, `InputGroupIgnore`, `InputGroupMenu`, `FormAdornment`, `FormAdornmentText`, `FormAdornmentIcon`, `FormGhost`                                      |
| Specialized inputs | `Combobox`, `ButtonCombobox`, `ComboboxOption`, `ComboboxGroup`, `DatePicker`, `DatePickerButton`, `DatePickerInline`, `OTPInput`, `PasswordStrength`, `Chip`, `ChipIcon`, `ChipImage`, `ChipDismiss` |

## Content and layout

| Area              | Public components                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Content           | `Blockquote`, `BlockquoteFooter`, `Figure`, `FigureImage`, `FigureCaption`, `Image`, `Table` |
| Responsive layout | `Container`, `Row`, `Col`, `Grid`, `GridItem`, `Ratio`                                       |
| Layout helpers    | `Link`, `Stack`, `StackContainer`, `VerticalRule`                                            |

## Idea React extensions

| Area                  | Public components                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI and interaction    | `ClickBoundary`, `Icon`, `Loading`, `OverlayBox`, `PageNav`, `ScrollNav`, `ShareBox`, `SpinnerButton`, `TableSpinner`                                                      |
| Text and code         | `CodeBlock`, `LiveTSX`, `MarkdownView`, `TextTruncate`, `TypeEcho`                                                                                                         |
| Time and data display | `Countdown`, `MonthCalendar`, `Nameplate`, `Time`, `TimeDistance`, `Timeline`, `UserRankView`, `ZodiacBar`, `HorizontalMarquee`, `HorizontalMarqueeBox`, `VerticalMarquee` |
| Dialog model          | `DialogBox`, `DialogBoxClose`                                                                                                                                              |

## Selecting and composing components

- Start with the semantic task: use a `Button` for an action, a `FormControl` for an input, `Dialog` or `Drawer` for an overlay, and `Table` for tabular data.
- For compound APIs, use the documented family parts together. For example, compose `Card` with `CardHeader`, `CardBody` and `CardFooter`; do not recreate the wrapper with upstream component classes.
- Use the component guide and type declarations to determine whether a control is static or stateful, how events are reported, and whether a component owns its trigger or overlay.
- API docs are the source of truth for available exports and current props. This catalog is an index, not a substitute for the API reference; public types and helpers may evolve independently.
