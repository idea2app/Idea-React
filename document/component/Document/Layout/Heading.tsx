import classNames from 'classnames';
import { cloneElement, ComponentProps, FC, ReactElement } from 'react';

import { Chip, ChipIcon } from '../../../../source/Form/Chip';
import { Stack } from '../../../../source/Helper/Stack';
import { site } from '../../../app/site';

const upstreamTitle = 'Bootstrap documentation';

export interface DocumentHeadingProps {
    heading: ReactElement<ComponentProps<'h1'>>;
    upstreamPath?: string;
    editPath: string;
}

export const DocumentHeading: FC<DocumentHeadingProps> = ({ upstreamPath, editPath, heading }) => (
    <Stack
        as="hgroup"
        direction="horizontal"
        gap={3}
        className="flex-wrap align-items-center justify-content-between w-100 mb-4"
    >
        {cloneElement(heading, { className: classNames('mb-0', heading.props.className) })}

        <Stack
            className="flex-wrap align-items-center justify-content-end ms-auto"
            direction="horizontal"
            gap={2}
        >
            {upstreamPath && (
                <Chip
                    as="a"
                    className="text-nowrap"
                    href={`https://getbootstrap.com/docs/6.0/${upstreamPath}`}
                    title={upstreamTitle}
                >
                    <ChipIcon style={{ color: '#712cf9' }} name="bootstrap" aria-hidden="true" />
                    {upstreamTitle}
                </Chip>
            )}
            <Chip as="a" className="text-nowrap" href={`${site.repository}/edit/main/${editPath}`}>
                <ChipIcon name="github" aria-hidden="true" />
                Edit in GitHub
            </Chip>
        </Stack>
    </Stack>
);
