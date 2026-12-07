import { FC, PropsWithChildren } from 'react';

import { Image } from '../../../source/Content/Image';
import { Col, Container, Row } from '../../../source/Layout/Grid';
import { site } from '../../app/site';
import { DocumentLink } from './Header';

export type DocumentFooterProps = PropsWithChildren<{
    columns: readonly { title: string; links: readonly DocumentLink[] }[];
    homeHref?: string;
    brand?: string;
}>;

export const DocumentFooter: FC<DocumentFooterProps> = ({
    columns,
    children,
    homeHref = './',
    brand = 'Idea React'
}) => (
    <Container as="footer" className="mt-12 py-12 px-6 fg-2">
        <Row className="g-9">
            <Col xs={12} lg={4}>
                <a
                    href={homeHref}
                    className="d-inline-flex align-items-center gap-3 mb-4 fg-body text-lg text-decoration-none"
                >
                    <Image width="32" height="32" src={site.logo} alt="" />
                    <span>{brand}</span>
                </a>
                <div className="text-sm">{children}</div>
            </Col>
            {columns.map(({ title, links }) => (
                <Col key={title} as="section" xs={6} md={3} lg={2}>
                    <h2 className="text-lg fw-medium mb-3">{title}</h2>
                    <ul className="list-unstyled mb-0">
                        {links.map(({ href, label }) => (
                            <li key={label} className="mb-3">
                                <a href={href} className="fg-2 text-decoration-none">
                                    {label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </Col>
            ))}
        </Row>
    </Container>
);
