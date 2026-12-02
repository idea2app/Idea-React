import assert from 'node:assert/strict';
import { before, it, mock } from 'node:test';
import { setTimeout } from 'node:timers/promises';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';

import { DatePicker, DatePickerButton, DatePickerInline } from '../../source/Form';

before(() =>
    Object.assign(globalThis, {
        NodeFilter: window.NodeFilter,
        requestAnimationFrame: window.requestAnimationFrame.bind(window),
        cancelAnimationFrame: window.cancelAnimationFrame.bind(window)
    })
);

it('renders a native date control by default', () => {
    const ref = createRef<HTMLInputElement>();
    render(<DatePicker ref={ref} aria-label="Start date" min="2026-01-01" />);

    assert.equal(screen.getByLabelText('Start date').getAttribute('type'), 'date');
    assert.equal(screen.getByLabelText('Start date').getAttribute('min'), '2026-01-01');
    assert.equal(ref.current, screen.getByLabelText('Start date'));
});

it('supports button and inline calendars with multi-month range and formatting options', async () => {
    const changed = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');

    const options = { locale: 'en-US', dateFormat: { year: 'numeric' as const } };
    const ref = createRef<HTMLDivElement>();
    const { unmount } = render(
        <div>
            <DatePickerButton
                leadingIcon="calendar-week"
                selectionMode="multiple-ranged"
                displayMonthsCount={2}
                firstWeekday={0}
                placement="center"
                datepickerTheme="dark"
                selectedDates={['2026-06-25', '2026-07-08']}
                options={options}
                onDatesChange={changed}
            >
                Dates
            </DatePickerButton>
            <DatePickerInline ref={ref} aria-label="Inline calendar" />
        </div>
    );
    const button = screen.getByRole('button', { name: 'Dates' });
    const inline = screen.getByLabelText('Inline calendar');

    await waitFor(() => assert.ok(Plugin.getInstance(button)));
    await waitFor(() => assert.ok(Plugin.getInstance(inline)));

    assert.equal(button.getAttribute('data-bs-display-months-count'), '2');
    assert.equal(button.getAttribute('data-bs-first-weekday'), '0');
    assert.equal(button.getAttribute('data-bs-datepicker-theme'), 'dark');
    assert.ok(button.querySelector('.bi-calendar-week'));
    assert.equal(ref.current, inline);
    assert.equal(inline.getAttribute('data-bs-inline'), 'true');
    fireEvent.click(button);

    await waitFor(() =>
        assert.deepEqual(Plugin.getInstance(button)?.getSelectedDates(), [
            '2026-06-25',
            '2026-07-08'
        ])
    );
    button.dispatchEvent(
        Object.assign(new Event('change.bs.datepicker'), { dates: ['2026-07-09'] })
    );
    assert.deepEqual(changed.mock.calls[0].arguments[0], ['2026-07-09']);

    unmount();
    await setTimeout(0);

    assert.equal(Plugin.getInstance(button), null);
    assert.equal(Plugin.getInstance(inline), null);
});

it('reconfigures enhanced inputs when options change and releases enhanced mode', async () => {
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');

    const { rerender } = render(<DatePicker aria-label="Date" min="2026-01-01" enhanced />);
    const input = screen.getByLabelText('Date');

    await waitFor(() => assert.ok(Plugin.getInstance(input)));

    const original = Plugin.getInstance(input);

    rerender(<DatePicker aria-label="Date" min="2026-02-01" displayMonthsCount={2} enhanced />);
    await waitFor(() =>
        assert.ok(Plugin.getInstance(input) && Plugin.getInstance(input) !== original)
    );
    rerender(<DatePicker aria-label="Date" />);

    await waitFor(() => assert.equal(Plugin.getInstance(input), null));
    assert.equal(input.getAttribute('type'), 'date');
});

it('preserves the original input and listeners when enhanced mode is reconfigured', async () => {
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');
    const changed = mock.fn();
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(
        <DatePicker ref={ref} name="date" aria-label="Date" enhanced onChange={changed} />
    );
    const input = screen.getByLabelText('Date') as HTMLInputElement;

    await waitFor(() => assert.ok(Plugin.getInstance(input)));

    rerender(
        <DatePicker
            ref={ref}
            name="date"
            aria-label="Date"
            displayMonthsCount={2}
            enhanced
            onChange={changed}
        />
    );
    await waitFor(() => assert.ok(Plugin.getInstance(input)));

    assert.equal(screen.getByLabelText('Date', { selector: 'input' }), input);
    assert.equal(ref.current, input);

    fireEvent.change(input, { target: { value: '2026-06-25' } });

    assert.equal(changed.mock.callCount(), 1);
});

it('initializes and disposes the Bootstrap datepicker in enhanced mode', async () => {
    const { default: Datepicker } = await import('bootstrap/js/src/datepicker.js');
    const { unmount } = render(
        <div>
            <DatePicker aria-label="Appointment" selectionMode="multiple" enhanced />
        </div>
    );
    const input = screen.getByLabelText('Appointment');

    assert.equal(input.getAttribute('data-bs-selection-mode'), 'multiple');

    await waitFor(() => assert.ok(Datepicker.getInstance(input)));

    assert.equal(input.getAttribute('data-bs-toggle'), 'datepicker');

    unmount();
    await setTimeout(0);

    assert.equal(Boolean(Datepicker.getInstance(input)), false);
});

it('initializes prefilled server-rendered inputs with their options before enabling the data API', async () => {
    const options = { locale: 'en-GB', toggleElement: '#calendar-button', showOnFocus: false };
    const field = (
        <DatePicker
            name="departure"
            aria-label="Departure"
            defaultValue="2026-10-05"
            enhanced
            options={options}
        />
    );
    const html = renderToString(field);

    assert.doesNotMatch(html, /data-bs-toggle="datepicker"/);

    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');
    render(
        <form>
            {field}
            <button type="button" id="calendar-button">
                Calendar
            </button>
        </form>
    );
    const input = screen.getByLabelText('Departure') as HTMLInputElement;
    const button = screen.getByRole('button', { name: 'Calendar' });

    await waitFor(() => assert.ok(Plugin.getInstance(input)));

    assert.equal(input.value, '05/10/2026');
    assert.deepEqual(Plugin.getInstance(input)?.getSelectedDates(), ['2026-10-05']);
    assert.equal(button.getAttribute('aria-expanded'), 'false');

    fireEvent.click(button);
    await waitFor(() => assert.equal(button.getAttribute('aria-expanded'), 'true'));
});

it('controls popup visibility through props and reports user requests', async () => {
    const changed = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');
    const { rerender } = render(
        <DatePicker aria-label="Controlled date" enhanced open={false} onOpenChange={changed} />
    );
    const input = screen.getByLabelText('Controlled date');

    await waitFor(() => assert.ok(Plugin.getInstance(input)));
    fireEvent.focusIn(input);

    assert.equal(changed.mock.calls[0].arguments[0], true);
    assert.notEqual(input.getAttribute('aria-expanded'), 'true');

    rerender(<DatePicker aria-label="Controlled date" enhanced open onOpenChange={changed} />);
    await waitFor(() => assert.equal(input.getAttribute('aria-expanded'), 'true'));

    rerender(
        <DatePicker aria-label="Controlled date" enhanced open={false} onOpenChange={changed} />
    );
    await waitFor(() => assert.equal(input.getAttribute('aria-expanded'), 'false'));
    assert.deepEqual(
        changed.mock.calls.map(({ arguments: [open] }) => open),
        [true]
    );
});

it('keeps uncontrolled button interactions and reports visibility changes', async () => {
    const changed = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');

    render(<DatePickerButton onOpenChange={changed}>Open calendar</DatePickerButton>);
    const button = screen.getByRole('button', { name: 'Open calendar' });

    await waitFor(() => assert.ok(Plugin.getInstance(button)));
    fireEvent.click(button);
    await waitFor(() => assert.equal(button.getAttribute('aria-expanded'), 'true'));

    assert.equal(changed.mock.calls[0].arguments[0], true);
});

it('forwards and allows cancellation of popup lifecycle events', async () => {
    const before = mock.fn((event: Event) => event.preventDefault());
    const shown = mock.fn();
    const hidden = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');
    const { rerender } = render(
        <DatePickerButton onShow={before} onShown={shown} onHidden={hidden}>
            Lifecycle calendar
        </DatePickerButton>
    );
    const button = screen.getByRole('button', { name: 'Lifecycle calendar' });
    await waitFor(() => assert.ok(Plugin.getInstance(button)));

    fireEvent.click(button);
    assert.equal(before.mock.calls[0].arguments[0].type, 'show.bs.datepicker');
    assert.notEqual(button.getAttribute('aria-expanded'), 'true');

    rerender(
        <DatePickerButton onShown={shown} onHidden={hidden}>
            Lifecycle calendar
        </DatePickerButton>
    );
    fireEvent.click(button);
    await waitFor(() => assert.equal(shown.mock.callCount(), 1));
    fireEvent.click(button);
    await waitFor(() => assert.equal(hidden.mock.callCount(), 1));
});

it('restores controlled button visibility after reconfiguration and rapid changes', async () => {
    const changed = mock.fn();
    const { default: Plugin } = await import('bootstrap/js/src/datepicker.js');
    const { rerender, unmount } = render(
        <DatePickerButton open onOpenChange={changed}>
            Controlled button
        </DatePickerButton>
    );
    const button = screen.getByRole('button', { name: 'Controlled button' });
    await waitFor(() => assert.equal(button.getAttribute('aria-expanded'), 'true'));
    const original = Plugin.getInstance(button);

    rerender(
        <DatePickerButton open={false} onOpenChange={changed}>
            Controlled button
        </DatePickerButton>
    );
    rerender(
        <DatePickerButton open selectionMode="multiple" onOpenChange={changed}>
            Controlled button
        </DatePickerButton>
    );
    await waitFor(() => {
        assert.notEqual(Plugin.getInstance(button), original);
        assert.equal(button.getAttribute('aria-expanded'), 'true');
    });
    fireEvent.click(button);
    assert.equal(changed.mock.calls[0].arguments[0], false);
    assert.equal(button.getAttribute('aria-expanded'), 'true');

    unmount();
    await setTimeout(0);
    assert.equal(Plugin.getInstance(button), null);
});
