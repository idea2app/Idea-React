import { license, version } from '../../package.json';
import type { DocumentLink } from '../component/Document/Header';
import nextConfig from '../next.config';

const repository = 'https://github.com/idea2app/Idea-React';

export const site = {
    version,
    license,
    repository,
    community: `${repository}/discussions`,
    home: `${nextConfig.basePath || ''}/`,
    logo: `${nextConfig.basePath || ''}/idea-react-logo.svg`,
    install: `npm i idea-react${version.includes('-') ? '@next' : ''}`,
    docs: `${nextConfig.basePath || ''}/getting-started/install/`,
    api: 'https://idea2app.github.io/Idea-React/',
    components: `${nextConfig.basePath || ''}/components/`,
    examples: `${nextConfig.basePath || ''}/examples/`,
    templates: `${nextConfig.basePath || ''}/templates/`,
    forms: `${nextConfig.basePath || ''}/forms/`,
    gettingStarted: `${nextConfig.basePath || ''}/getting-started/`,
    customize: `${nextConfig.basePath || ''}/customize/`,
    guides: `${nextConfig.basePath || ''}/guides/`
};

export const navigation: DocumentLink[] = [
    { label: 'Docs', href: site.docs },
    { label: 'Examples', href: site.examples },
    { label: 'Templates', href: site.templates },
    { label: 'API', href: site.api },
    { label: 'Community', href: site.community }
];

export const versions: DocumentLink[] = [
    {
        label: `v${version} (prerelease)`,
        href: `https://www.npmjs.com/package/idea-react/v/${version}`
    },
    {
        label: 'Stable release',
        href: 'https://www.npmjs.com/package/idea-react?activeTab=versions'
    },
    { label: 'All releases', href: `${site.repository}/releases` }
];

export const footerColumns = [
    {
        title: 'Links',
        links: [
            { label: 'Home', href: './' },
            { label: 'Docs', href: site.docs },
            { label: 'Examples', href: site.examples },
            { label: 'Templates', href: site.templates },
            { label: 'API reference', href: site.api }
        ]
    },
    {
        title: 'Guides',
        links: [
            { label: 'Getting started', href: site.gettingStarted },
            { label: 'Customize', href: site.customize },
            { label: 'Guides', href: site.guides },
            { label: 'Migration', href: `${site.guides}migration/` },
            { label: 'React + MobX', href: 'https://github.com/idea2app/React-MobX-Bootstrap-ts' },
            { label: 'Next.js starter', href: 'https://github.com/idea2app/Next-Bootstrap-ts' },
            { label: 'Source code', href: `${site.repository}/tree/main/source` }
        ]
    },
    {
        title: 'Projects',
        links: [
            { label: 'Idea React', href: site.repository },
            { label: 'RESTful tables', href: 'https://github.com/idea2app/MobX-RESTful-table' },
            { label: 'OpenReactMap', href: 'https://github.com/idea2app/OpenReactMap' },
            { label: 'idea2app', href: 'https://idea2.app/' }
        ]
    },
    {
        title: 'Community',
        links: [
            { label: 'Discussions', href: site.community },
            { label: 'Pull requests', href: `${site.repository}/pulls` },
            { label: 'Contributors', href: `${site.repository}/graphs/contributors` },
            { label: 'NPM', href: 'https://www.npmjs.com/package/idea-react' }
        ]
    }
];
