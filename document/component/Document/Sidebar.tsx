import classNames from 'classnames';
import { FC } from 'react';

import { Nav, NavItem, NavLink } from '../../../source/Base/Nav';
import { Icon } from '../../../source/Extension/Icon';
import { Stack } from '../../../source/Helper/Stack';
import nextConfig from '../../next.config.ts';
import * as style from './style.module.less';

type NavLink = Record<'label' | 'slug', string>;

type NavGroup = Record<
    'label' | 'icon' | 'iconClassName' | 'href' | 'itemHref' | 'slug',
    string
> & {
    items: readonly NavLink[];
};

const components: NavLink[] = [
    { label: 'Accordion', slug: 'accordion' },
    { label: 'Alert', slug: 'alert' },
    { label: 'Avatar', slug: 'avatar' },
    { label: 'Badge', slug: 'badge' },
    { label: 'Breadcrumb', slug: 'breadcrumb' },
    { label: 'Button', slug: 'button' },
    { label: 'Button group', slug: 'button-group' },
    { label: 'Card', slug: 'card' },
    { label: 'Carousel', slug: 'carousel' },
    { label: 'Close button', slug: 'close-button' },
    { label: 'Collapse', slug: 'collapse' },
    { label: 'Dialog', slug: 'dialog' },
    { label: 'Drawer', slug: 'drawer' },
    { label: 'List group', slug: 'list-group' },
    { label: 'Menu', slug: 'menu' },
    { label: 'Nav', slug: 'nav' },
    { label: 'Nav overflow', slug: 'nav-overflow' },
    { label: 'Navbar', slug: 'navbar' },
    { label: 'Pagination', slug: 'pagination' },
    { label: 'Placeholder', slug: 'placeholder' },
    { label: 'Popover', slug: 'popover' },
    { label: 'Progress', slug: 'progress' },
    { label: 'Scrollspy', slug: 'scrollspy' },
    { label: 'Spinner', slug: 'spinner' },
    { label: 'Stepper', slug: 'stepper' },
    { label: 'Tab', slug: 'tab' },
    { label: 'Toasts', slug: 'toasts' },
    { label: 'Toggler', slug: 'toggler' },
    { label: 'Tooltip', slug: 'tooltip' }
];
const extensions: NavLink[] = [
    { label: 'Click boundary', slug: 'click-boundary' },
    { label: 'Code block', slug: 'code-block' },
    { label: 'Countdown', slug: 'countdown' },
    { label: 'DialogBox model', slug: 'dialog-model' },
    { label: 'Markdown view', slug: 'markdown-view' },
    { label: 'Horizontal marquee', slug: 'horizontal-marquee' },
    { label: 'Icon', slug: 'icon' },
    { label: 'Live TSX', slug: 'live-tsx' },
    { label: 'Loading', slug: 'loading' },
    { label: 'Month calendar', slug: 'month-calendar' },
    { label: 'Nameplate', slug: 'nameplate' },
    { label: 'Overlay box', slug: 'overlay-box' },
    { label: 'Page nav', slug: 'page-nav' },
    { label: 'Scroll nav', slug: 'scroll-nav' },
    { label: 'Share box', slug: 'share-box' },
    { label: 'Spinner button', slug: 'spinner-button' },
    { label: 'Table spinner', slug: 'table-spinner' },
    { label: 'Text truncate', slug: 'text-truncate' },
    { label: 'Time', slug: 'time' },
    { label: 'Time distance', slug: 'time-distance' },
    { label: 'Timeline', slug: 'timeline' },
    { label: 'Type echo', slug: 'type-echo' },
    { label: 'User rank', slug: 'user-rank' },
    { label: 'Vertical marquee', slug: 'vertical-marquee' },
    { label: 'Zodiac bar', slug: 'zodiac-bar' }
];
const forms: NavLink[] = [
    { label: 'Overview', slug: '' },
    { label: 'Field', slug: 'field' },
    { label: 'Form control', slug: 'form-control' },
    { label: 'Checkbox', slug: 'checkbox' },
    { label: 'Chips', slug: 'chips' },
    { label: 'Radio', slug: 'radio' },
    { label: 'Switch', slug: 'switch' },
    { label: 'Range', slug: 'range' },
    { label: 'Input group', slug: 'input-group' },
    { label: 'Floating labels', slug: 'floating-labels' },
    { label: 'Form adorn', slug: 'form-adorn' },
    { label: 'Combobox', slug: 'combobox' },
    { label: 'Datepicker', slug: 'datepicker' },
    { label: 'OTP input', slug: 'otp-input' },
    { label: 'Password strength', slug: 'password-strength' },
    { label: 'Layout', slug: 'layout' },
    { label: 'Validation', slug: 'validation' }
];
const guides: NavLink[] = [
    { label: 'Install', slug: 'install' },
    { label: 'Approach', slug: 'approach' },
    { label: 'Accessibility', slug: 'accessibility' },
    { label: 'Browsers and devices', slug: 'browsers-devices' },
    { label: 'Color', slug: 'color' },
    { label: 'Color modes', slug: 'color-modes' },
    { label: 'Component customization', slug: 'components' },
    { label: 'CSS variables', slug: 'css-variables' },
    { label: 'JavaScript and React', slug: 'javascript' },
    { label: 'Optimize', slug: 'optimize' },
    { label: 'RTL', slug: 'rtl' },
    { label: 'Theme customization', slug: 'theme' },
    { label: 'Transitions', slug: 'transitions' },
    { label: 'Migration', slug: 'migration' },
    { label: 'Parcel', slug: 'parcel' },
    { label: 'Vite', slug: 'vite' },
    { label: 'Webpack', slug: 'webpack' },
    { label: 'Next.js', slug: 'next' },
    { label: 'Ecosystem', slug: 'ecosystem' }
];
export const documentGroups: NavGroup[] = [
    {
        label: 'Guides',
        icon: 'rocket-takeoff',
        iconClassName: 'fg-accent',
        href: 'guides/',
        itemHref: 'guides/',
        slug: 'guides',
        items: guides
    },
    {
        label: 'Components',
        icon: 'menu-button-wide-fill',
        iconClassName: 'fg-info',
        href: 'components/',
        itemHref: 'components/',
        slug: 'components',
        items: components
    },
    {
        label: 'Layout',
        icon: 'grid',
        iconClassName: 'fg-info',
        href: 'layout/grid/',
        itemHref: 'layout/',
        slug: 'layout',
        items: [
            { label: 'Breakpoints', slug: 'breakpoints' },
            { label: 'Columns', slug: 'columns' },
            { label: 'Containers', slug: 'containers' },
            { label: 'CSS Grid', slug: 'css-grid' },
            { label: 'Grid', slug: 'grid' },
            { label: 'Gutters', slug: 'gutters' },
            { label: 'Utilities', slug: 'utilities' },
            { label: 'Z-index', slug: 'z-index' }
        ]
    },
    {
        label: 'Helpers',
        icon: 'tools',
        iconClassName: 'fg-info',
        href: 'helpers/stacks/',
        itemHref: 'helpers/',
        slug: 'helpers',
        items: [
            { label: 'Focus ring', slug: 'focus-ring' },
            { label: 'Hover lift', slug: 'hover-lift' },
            { label: 'Icon link', slug: 'icon-link' },
            { label: 'Position', slug: 'position' },
            { label: 'Stacks', slug: 'stacks' },
            { label: 'Stretched link', slug: 'stretched-link' },
            { label: 'Text truncation', slug: 'text-truncation' },
            { label: 'Vertical rule', slug: 'vertical-rule' },
            { label: 'Visually hidden', slug: 'visually-hidden' }
        ]
    },
    {
        label: 'Utilities',
        icon: 'tools',
        iconClassName: 'fg-info',
        href: 'utilities/aspect-ratio/',
        itemHref: 'utilities/',
        slug: 'utilities',
        items: [
            { label: 'Align content', slug: 'align-content' },
            { label: 'Align items', slug: 'align-items' },
            { label: 'Align self', slug: 'align-self' },
            { label: 'Aspect ratio', slug: 'aspect-ratio' },
            { label: 'Background', slug: 'background' },
            { label: 'Border', slug: 'border' },
            { label: 'Border color', slug: 'border-color' },
            { label: 'Border radius', slug: 'border-radius' },
            { label: 'Color scheme', slug: 'color-scheme' },
            { label: 'Colors', slug: 'colors' },
            { label: 'Container queries', slug: 'container-queries' },
            { label: 'Display', slug: 'display' },
            { label: 'Divide', slug: 'divide' },
            { label: 'Flex', slug: 'flex' },
            { label: 'Float', slug: 'float' },
            { label: 'Font family', slug: 'font-family' },
            { label: 'Font size', slug: 'font-size' },
            { label: 'Font style', slug: 'font-style' },
            { label: 'Font variant numeric', slug: 'font-variant-numeric' },
            { label: 'Font weight', slug: 'font-weight' },
            { label: 'Gap', slug: 'gap' },
            { label: 'Grid', slug: 'grid' },
            { label: 'Height', slug: 'height' },
            { label: 'Justify content', slug: 'justify-content' },
            { label: 'Justify items', slug: 'justify-items' },
            { label: 'Line height', slug: 'line-height' },
            { label: 'Link', slug: 'link' },
            { label: 'Margin', slug: 'margin' },
            { label: 'Motion', slug: 'motion' },
            { label: 'Object fit', slug: 'object-fit' },
            { label: 'Opacity', slug: 'opacity' },
            { label: 'Overflow', slug: 'overflow' },
            { label: 'Padding', slug: 'padding' },
            { label: 'Place items', slug: 'place-items' },
            { label: 'Pointer events', slug: 'pointer-events' },
            { label: 'Position', slug: 'position' },
            { label: 'Shadows', slug: 'shadows' },
            { label: 'Space', slug: 'space' },
            { label: 'Text alignment', slug: 'text-alignment' },
            { label: 'Text decoration', slug: 'text-decoration' },
            { label: 'Text transform', slug: 'text-transform' },
            { label: 'Text wrapping', slug: 'text-wrapping' },
            { label: 'Theme', slug: 'theme' },
            { label: 'User select', slug: 'user-select' },
            { label: 'Vertical alignment', slug: 'vertical-align' },
            { label: 'Visibility', slug: 'visibility' },
            { label: 'Width', slug: 'width' },
            { label: 'Z-index', slug: 'z-index' }
        ]
    },
    {
        label: 'Content',
        icon: 'body-text',
        iconClassName: 'fg-info',
        href: 'content/images/',
        itemHref: 'content/',
        slug: 'content',
        items: [
            { label: 'Images', slug: 'images' },
            { label: 'Prose', slug: 'prose' },
            { label: 'Reboot', slug: 'reboot' },
            { label: 'Tables', slug: 'tables' },
            { label: 'Typography', slug: 'typography' }
        ]
    },
    {
        label: 'Forms',
        icon: 'ui-checks',
        iconClassName: 'fg-primary',
        href: 'forms/',
        itemHref: 'forms/',
        slug: 'forms',
        items: forms
    },
    {
        label: 'Extensions',
        icon: 'puzzle-fill',
        iconClassName: 'fg-accent',
        href: 'extensions/',
        itemHref: 'extensions/',
        slug: 'extensions',
        items: extensions
    }
];
const basePath = nextConfig.basePath || '';

export interface SidebarProps {
    active?: string;
}

export const Sidebar: FC<SidebarProps> = ({ active }) => (
    <nav
        className={`d-flex flex-column pb-3 ${style.sidebar}`}
        aria-label="Documentation navigation"
    >
        {documentGroups.map(
            ({ label, icon, iconClassName, href, itemHref, slug: groupSlug, items }) => (
                <Stack key={label} className="py-2">
                    <strong className="d-flex align-items-center gap-1 fw-semibold">
                        <Icon name={icon} className={iconClassName} aria-hidden="true" />
                        <a
                            className="fg-body text-decoration-none"
                            href={`${basePath}/${href}`}
                            aria-current={active === groupSlug ? 'page' : undefined}
                        >
                            {label}
                        </a>
                    </strong>
                    <Nav as="ul" className="mt-1" vertical>
                        {items.map(({ label, slug }) => {
                            const current = active?.includes('/')
                                ? active === `${groupSlug}/${slug}`
                                : active === slug || (active === groupSlug && !slug);

                            return (
                                <NavItem key={label}>
                                    <NavLink
                                        className={classNames('border-0', style.sidebarLink, {
                                            active: current
                                        })}
                                        href={`${basePath}/${itemHref}${slug ? `${slug}/` : ''}`}
                                        aria-current={current ? 'page' : undefined}
                                    >
                                        {label}
                                    </NavLink>
                                </NavItem>
                            );
                        })}
                    </Nav>
                </Stack>
            )
        )}
    </nav>
);
