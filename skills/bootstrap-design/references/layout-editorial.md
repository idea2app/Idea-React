# Blog, Long-Form and Reading Documentation Blueprint

This blueprint distills the photo masthead, article stream and narrow reading column of [Clean Blog][1] and its [source][2], along with the coral accent, Newsreader headings and News Cycle navigation in [Bootswatch Journal][3] and its [v6 source][4]. Clean Blog's selected source manifest uses Bootstrap 5.2.3; use it for visual and content structure only. Defer final markup and responsive utilities to Bootstrap 6's official Skills.

## Reading container and typography

- Keep long-form copy to a maximum line width of about 42–48rem, or around 60–75 Latin characters per line. On narrow screens, use natural margins rather than preserving empty desktop columns.
- Establish clear size and weight contrast between headings, body copy and metadata. Article-list titles can use a stronger sans serif; long-form text can use a serif such as Lora, while navigation, labels and metadata use a clean sans serif.
- Journal-inspired editorial headings may use a condensed or distinctive display face, but optimize body copy for extended reading. Choose at most one heading/body pairing and provide system fallbacks.
- Keep body line height generous and paragraph spacing larger than within-line spacing. Secondary text may be quieter, but do not reduce both its size and contrast.

## Article list

1. **Site navigation:** Build a light top bar from the brand and a few primary sections. Navigation should not outshine article titles.
2. **Photo masthead:** Use a wide thematic image with a title and optional subtitle. Maintain title contrast over photography; do not rely on an overlay to rescue an unsuitable image.
3. **Article stream:** Keep titles, optional subtitles and author/date metadata in one centered, narrow column. Separate stories with whitespace or fine rules instead of giving each a heavy container.
4. **Pagination and footer:** Put a clear next-page action after the list. Use the footer for secondary details such as credits, subscriptions and social links.

## Article detail

- Order the article header as category or section, one primary title, optional subtitle, author and publication date. Show reading time only when it is based on a real estimate.
- Open with a dek that establishes context, then progress through meaningful sections. Give paragraphs, lists, quotations, code and images a deliberate rhythm.
- Keep images within the reading column or make them intentional full-width chapter art. Place captions beside their images and never embed essential text in an image.
- A long article may use a desktop table of contents as secondary navigation. On mobile, place it before the body or provide an expandable entry point; do not squeeze the reading column.
- End with related stories or a next-article link. Do not stack several competing subscription and conversion panels at the bottom.

## Documentation content

- Keep the article reading column for help centers and guides; add a side table of contents only when the hierarchy is clear and useful for navigation.
- Code and tables may expand locally when needed, while the main text keeps a stable line length.
- Make heading levels, links, quotations and callouts easy to scan. A long page may provide a table of contents and current-section marker, but should not duplicate body headings.
- Reading mode suits a low-saturation paper-and-ink theme. Reserve brand accents mainly for links, selected locations and a few highlights; keep them out of long paragraphs.

## Anti-generic constraints

**Preserve:** A stable single-column reading width, distinct roles for serif body copy and sans-serif secondary information, paragraph rhythm, legible metadata and a clear heading hierarchy.

**Avoid:** Putting every paragraph in its own card, centering the whole article, excessively long lines, frosted-glass reading panels, purple-blue gradients, decorative illustrations in place of content hierarchy, and setting every heading at the same oversized scale.

[1]: https://startbootstrap.com/theme/clean-blog
[2]: https://github.com/StartBootstrap/startbootstrap-clean-blog/tree/master
[3]: https://bootswatch.com/
[4]: https://github.com/thomaspark/bootswatch/tree/v6/dist/journal
