'use client';

import type OtpInput from 'bootstrap/js/src/otp-input.js';
import classNames from 'classnames';
import { ComponentPropsWithoutRef, forwardRef, Ref } from 'react';

import { AsProps, polymorphic } from '../Helper/Polymorphic';
import { FormPlugin } from './Plugin';
import { FormValidationProps } from './Primitives';

export type OTPInputEvent = Event & { value: string };

export type OTPInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'maxLength' | 'size'> &
    FormValidationProps & {
        length: number;
        type?: 'numeric' | 'alphanumeric' | 'alpha';
        mask?: boolean;
        groups?: number[];
        separator?: string;
        pasteTransformer?: (text: string) => string;
        connected?: boolean;
        size?: 'sm' | 'lg';
        wrapperClassName?: string;
        onComplete?: (value: string, event: OTPInputEvent) => unknown;
        onValueChange?: (value: string, event: OTPInputEvent) => unknown;
    };

interface OTPInputComponentProps extends OTPInputProps, AsProps {
    forwardedRef?: Ref<HTMLElement>;
}

class OTPInputComponent extends FormPlugin<OTPInputComponentProps, OtpInput> {
    protected configurationChanged = (previous: OTPInputComponentProps) =>
        previous.length !== this.props.length ||
        previous.type !== this.props.type ||
        previous.mask !== this.props.mask ||
        previous.separator !== this.props.separator ||
        previous.pasteTransformer !== this.props.pasteTransformer ||
        JSON.stringify(previous.groups) !== JSON.stringify(this.props.groups);

    protected load = async () => {
        const { default: Plugin } = await import('bootstrap/js/src/otp-input.js');
        const {
            length,
            type = 'numeric',
            mask = false,
            groups = null,
            separator = '·',
            pasteTransformer = null
        } = this.props;

        return (element: HTMLDivElement) => {
            element.addEventListener('complete.bs.otpInput', this.handleComplete);
            element.addEventListener('input.bs.otpInput', this.handleValueChange);

            return Plugin.getOrCreateInstance(element, {
                length,
                type,
                mask,
                groups,
                separator,
                pasteTransformer
            });
        };
    };

    protected updatePlugin() {
        const { value } = this.props;
        const slots = this.element.current?.querySelector('.otp-slots');

        slots?.classList.add('min-w-0', 'max-w-100');

        for (const slot of slots?.querySelectorAll('.otp-slot') ?? [])
            slot.classList.add('min-w-0');

        if (value !== undefined && this.instance?.getValue() !== String(value))
            this.instance?.setValue(String(value));
    }

    protected dispose() {
        this.element.current?.removeEventListener('complete.bs.otpInput', this.handleComplete);
        this.element.current?.removeEventListener('input.bs.otpInput', this.handleValueChange);
        super.dispose();
    }

    private handleComplete = (event: Event) =>
        this.props.onComplete?.((event as OTPInputEvent).value, event as OTPInputEvent);

    private handleValueChange = (event: Event) =>
        this.props.onValueChange?.((event as OTPInputEvent).value, event as OTPInputEvent);

    private forwardRef = (element: HTMLElement | null) => {
        const { forwardedRef } = this.props;

        if (typeof forwardedRef === 'function') forwardedRef(element);
        else if (forwardedRef) forwardedRef.current = element;
    };

    private setRootRef = (element: HTMLDivElement | null) => {
        this.element.current = element;

        if (this.props.as) this.forwardRef(element);
    };

    render() {
        const {
            as: Root = 'div',
            className,
            wrapperClassName,
            length,
            type = 'numeric',
            mask,
            groups,
            separator,
            pasteTransformer: _pasteTransformer,
            connected,
            size,
            validation,
            onComplete: _onComplete,
            onValueChange: _onValueChange,
            forwardedRef: _forwardedRef,
            autoComplete = 'one-time-code',
            ...props
        } = this.props;
        const characters =
            type === 'numeric' ? '[0-9]' : type === 'alpha' ? '[A-Za-z]' : '[A-Za-z0-9]';
        const minimum = props.minLength && props.minLength > 0 ? `{${props.minLength},}` : '*';
        const pattern = props.pattern ?? `${characters}${minimum}`;

        return (
            <Root
                {...(this.props.as ? props : {})}
                ref={this.setRootRef}
                className={classNames(
                    'otp min-w-0 max-w-100',
                    connected && 'otp-connected',
                    size && `otp-${size}`,
                    validation && `is-${validation}`,
                    wrapperClassName
                )}
                data-bs-otp=""
                data-bs-length={length}
                data-bs-type={type}
                data-bs-mask={mask || undefined}
                data-bs-groups={groups ? JSON.stringify(groups) : undefined}
                data-bs-separator={separator}
            >
                <input
                    {...(this.props.as ? {} : props)}
                    ref={this.props.as ? undefined : this.forwardRef}
                    name={props.name}
                    type="text"
                    maxLength={length}
                    autoComplete={autoComplete}
                    inputMode={props.inputMode ?? (type === 'numeric' ? 'numeric' : 'text')}
                    aria-invalid={validation ? validation === 'invalid' : props['aria-invalid']}
                    pattern={pattern}
                    className={classNames('otp-input', className)}
                />
            </Root>
        );
    }
}

export const OTPInput = polymorphic<OTPInputProps & { ref?: Ref<HTMLInputElement> }>(
    forwardRef<HTMLInputElement, OTPInputProps & AsProps>((props, forwardedRef) => (
        <OTPInputComponent {...props} forwardedRef={forwardedRef} />
    ))
);
OTPInput.displayName = 'OTPInput';
