import assert from 'node:assert/strict';
import { it, mock } from 'node:test';
import { setTimeout } from 'node:timers/promises';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { OTPInput } from '../../source/Form';

it('renders a single accessible one-time-code input with OTP options', () => {
    render(
        <OTPInput aria-label="Verification code" length={6} groups={[3, 3]} separator="-" mask />
    );
    const input = screen.getByLabelText('Verification code');
    const wrapper = input.parentElement;

    assert.equal(input.getAttribute('autocomplete'), 'one-time-code');
    assert.equal(input.getAttribute('maxlength'), '6');
    assert.equal(wrapper?.dataset.bsOtp, '');
    assert.equal(wrapper?.dataset.bsGroups, '[3,3]');
    assert.equal(wrapper?.dataset.bsSeparator, '-');
    assert.equal(wrapper?.dataset.bsMask, 'true');
    assert.ok(wrapper?.classList.contains('min-w-0'));
    assert.ok(wrapper?.classList.contains('max-w-100'));
});

it('honors explicit patterns and applies minimum length to the default pattern', () => {
    const { rerender } = render(<OTPInput aria-label="Code" length={6} minLength={4} />);
    const input = screen.getByLabelText('Code');

    assert.equal(input.getAttribute('pattern'), '[0-9]{4,}');

    rerender(<OTPInput aria-label="Code" length={6} minLength={4} pattern="[0-9]{5}" />);

    assert.equal(input.getAttribute('pattern'), '[0-9]{5}');
});

it('uses the current paste transformer after its prop changes', async () => {
    const { rerender } = render(
        <OTPInput aria-label="Code" length={4} pasteTransformer={text => text.slice(-4)} />
    );
    const input = screen.getByLabelText('Code') as HTMLInputElement;

    await waitFor(() => assert.equal(input.parentElement?.querySelectorAll('.otp-slot').length, 4));
    fireEvent.paste(input, { clipboardData: { getData: () => 'code:1234' } });

    assert.equal(input.value, '1234');

    rerender(<OTPInput aria-label="Code" length={4} pasteTransformer={text => text.slice(0, 4)} />);
    await waitFor(() => assert.equal(input.parentElement?.querySelectorAll('.otp-slot').length, 4));
    fireEvent.paste(input, { clipboardData: { getData: () => '9876:code' } });

    assert.equal(input.value, '9876');
});

it('allows grouped slots to shrink within narrow containers without dropping digits', async () => {
    render(
        <div style={{ width: 280 }}>
            <OTPInput aria-label="Narrow code" length={6} groups={[3, 3]} separator="-" />
        </div>
    );
    const wrapper = screen.getByLabelText('Narrow code').parentElement!;

    await waitFor(() => assert.equal(wrapper.querySelectorAll('.otp-slot').length, 6));

    const slots = wrapper.querySelector('.otp-slots')!;

    assert.ok(slots.classList.contains('min-w-0'));
    assert.ok(slots.classList.contains('max-w-100'));
    assert.equal(slots.querySelectorAll('.otp-slot.min-w-0').length, 6);
    assert.equal(slots.querySelector('.otp-separator')?.textContent, '-');
});

it('renders grouped masked slots, sanitizes paste and notifies completion', async () => {
    const complete = mock.fn();
    const changed = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/otp-input.js');
    const { unmount } = render(
        <OTPInput
            aria-label="PIN"
            length={4}
            groups={[2, 2]}
            separator="-"
            size="lg"
            validation="invalid"
            mask
            connected
            onComplete={complete}
            onValueChange={changed}
        />
    );
    const input = screen.getByLabelText('PIN') as HTMLInputElement;
    const wrapper = input.parentElement!;
    const nativeComplete = mock.fn();

    wrapper.addEventListener('complete.bs.otpInput', nativeComplete);

    await waitFor(() => assert.equal(wrapper.querySelectorAll('.otp-slot').length, 4));

    fireEvent.paste(input, { clipboardData: { getData: () => '12-34' } });

    assert.equal(input.value, '1234');
    assert.equal(wrapper.querySelector('.otp-separator')?.textContent, '-');
    assert.equal(wrapper.querySelector('.otp-slot')?.textContent, '•');
    assert.equal(complete.mock.calls[0].arguments[0], '1234');
    assert.equal(complete.mock.calls[0].arguments[1].type, 'complete.bs.otpInput');
    assert.equal(complete.mock.calls[0].arguments[1], nativeComplete.mock.calls[0].arguments[0]);
    assert.ok(changed.mock.callCount() > 0);
    assert.equal(changed.mock.calls[0].arguments[1].type, 'input.bs.otpInput');
    assert.ok(wrapper.classList.contains('is-invalid'));
    unmount();
    assert.equal(Plugin.getInstance(wrapper), null);
});

it('updates controlled values and rebuilds changed configurations without duplicate slots', async () => {
    const { rerender } = render(
        <OTPInput aria-label="Code" length={4} value="AB12" type="alphanumeric" readOnly />
    );
    const input = screen.getByLabelText('Code');
    const wrapper = input.parentElement!;

    await waitFor(() => assert.equal(wrapper.querySelectorAll('.otp-slot-filled').length, 4));

    rerender(<OTPInput aria-label="Code" length={3} value="XYZ" type="alpha" readOnly connected />);

    await waitFor(() => assert.equal(wrapper.querySelectorAll('.otp-slot').length, 3));
    assert.equal(wrapper.querySelectorAll('.otp-slot-filled').length, 3);
    assert.equal(input.getAttribute('inputmode'), 'text');
});

it('cancels obsolete initialization on reconfiguration and unmount', async () => {
    const { default: Plugin } = await import('bootstrap/js/src/otp-input.js');

    const { rerender, unmount } = render(<OTPInput aria-label="Code" length={4} />);
    const wrapper = screen.getByLabelText('Code').parentElement!;

    rerender(<OTPInput aria-label="Code" length={6} />);

    await waitFor(() => assert.equal(wrapper.querySelectorAll('.otp-slot').length, 6));
    assert.ok(Plugin.getInstance(wrapper));

    rerender(<OTPInput aria-label="Code" length={3} />);
    unmount();
    await setTimeout(0);
    assert.equal(Plugin.getInstance(wrapper), null);
    assert.equal(wrapper.querySelectorAll('.otp-slot').length, 0);
});
