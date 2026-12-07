import type { Metadata } from 'next';
import { PropsWithChildren } from 'react';

import { DocumentFrame } from '../component/Document/Frame';
import styles from '../component/Document/Frame.module.css';
import { ErrorHandler } from '../component/ErrorHandler';
import nextConfig from '../next.config';
import { site } from './site';

export const metadata: Metadata = {
    title: 'Idea React · Advanced components for Bootstrap & React',
    description: 'TypeScript-first Bootstrap 6 & React components powered by MobX 6/7.'
};

export default function RootLayout({ children }: Readonly<PropsWithChildren>) {
    return (
        <html lang="en" className={styles.document} suppressHydrationWarning>
            <head>
                <link rel="icon" type="image/svg+xml" href={site.logo} />
                <link
                    rel="stylesheet"
                    href="https://unpkg.com/github-markdown-css@5.9.0/github-markdown.css"
                />
                <link
                    rel="alternate"
                    type="application/rss+xml"
                    title="Idea React documentation"
                    href={`${nextConfig.basePath || ''}/rss.xml`}
                />
            </head>
            <body>
                <ErrorHandler />
                <DocumentFrame>{children}</DocumentFrame>
            </body>
        </html>
    );
}
