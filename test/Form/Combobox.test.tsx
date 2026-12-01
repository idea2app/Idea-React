import assert from 'node:assert/strict';
import { it, mock } from 'node:test';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';

import { Combobox, ComboboxGroup, ComboboxOption } from '../../source/Form';

Object.assign(globalThis, { CSS: window.CSS, HTMLInputElement: window.HTMLInputElement });

it('reports use of plugin methods before initialization', async () => {
    const ref = createRef<Combobox>();
    render(<Combobox ref={ref} aria-label="Tags" multiple allowCustom />);

    assert.throws(() => ref.current?.getValues(), /not initialized/);

    await waitFor(() => assert.deepEqual(ref.current?.getValues(), []));
});

it('forwards editor attributes and focus events while retaining root props and events', async () => {
    const focused = mock.fn();
    const blurred = mock.fn();
    const typed = mock.fn();
    const clicked = mock.fn();
    const { container, rerender } = render(
        <Combobox
            as="section"
            className="custom-root"
            data-testid="root"
            title="Root title"
            id="editor"
            aria-label="Tags"
            aria-required="true"
            autoComplete="on"
            inputMode="email"
            maxLength={20}
            tabIndex={-1}
            onFocus={event => focused(event.currentTarget)}
            onBlur={event => blurred(event.currentTarget)}
            onInput={event => typed(event.currentTarget)}
            onClick={event => clicked(event.currentTarget)}
        />
    );
    const root = screen.getByTestId('root');
    const input = screen.getByLabelText('Tags') as HTMLInputElement;
    await waitFor(() => assert.equal(input.getAttribute('role'), 'combobox'));

    assert.equal(root.tagName, 'SECTION');
    assert.equal(root.className, 'custom-root');
    assert.equal(root.title, 'Root title');
    assert.equal(root.hasAttribute('autocomplete'), false);
    assert.equal(input.id, 'editor');
    assert.equal(input.autocomplete, 'on');
    assert.equal(input.inputMode, 'email');
    assert.equal(input.maxLength, 20);
    assert.equal(input.tabIndex, -1);
    assert.equal(input.getAttribute('aria-required'), 'true');

    fireEvent.focus(input);
    fireEvent.input(input, { target: { value: 'a' } });
    fireEvent.click(input);
    fireEvent.blur(input);

    assert.equal(focused.mock.calls[0].arguments[0], input);
    assert.equal(blurred.mock.calls[0].arguments[0], input);
    assert.equal(typed.mock.calls[0].arguments[0], input);
    assert.equal(clicked.mock.calls[0].arguments[0], root);
    assert.equal(clicked.mock.callCount(), 1);
    assert.equal(container.querySelector('section'), root);

    rerender(<Combobox as="section" aria-label="Tags" autoComplete="email" multiple allowCustom />);
    await waitFor(() => assert.equal(input.autocomplete, 'email'));

    rerender(<Combobox as="section" aria-label="Tags" multiple allowCustom />);
    assert.equal(input.autocomplete, 'off');
});

it('keeps read-only selections unchanged and submits them', async () => {
    const changed = mock.fn();
    const ref = createRef<Combobox>();
    const { container, rerender } = render(
        <form aria-label="Profile">
            <Combobox
                ref={ref}
                name="role"
                aria-label="Role"
                multiple
                readOnly
                defaultValue={['editor']}
                onChange={changed}
            >
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    const input = screen.getByLabelText('Role') as HTMLInputElement;
    await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Remove Editor' })));

    assert.equal(input.readOnly, true);
    assert.equal(
        (screen.getByRole('button', { name: 'Remove Editor' }) as HTMLButtonElement).disabled,
        true
    );
    fireEvent.click(container.querySelector('[data-bs-value="admin"]')!);

    assert.deepEqual(ref.current?.getValues(), ['editor']);
    assert.equal(ref.current?.remove('editor'), false);
    assert.equal(changed.mock.callCount(), 0);
    assert.deepEqual(
        new window.FormData(screen.getByRole('form') as HTMLFormElement).getAll('role'),
        ['editor']
    );

    fireEvent.reset(screen.getByRole('form'));
    await new Promise(resolve => window.setTimeout(resolve, 10));
    assert.equal(
        (screen.getByRole('button', { name: 'Remove Editor' }) as HTMLButtonElement).disabled,
        true
    );

    rerender(
        <form aria-label="Profile">
            <Combobox name="role" aria-label="Role" multiple onChange={changed}>
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    assert.equal(
        (screen.getByRole('button', { name: 'Remove Editor' }) as HTMLButtonElement).disabled,
        false
    );
    fireEvent.click(screen.getByRole('button', { name: 'Remove Editor' }));
    assert.deepEqual(changed.mock.calls[0].arguments[0], []);
});

it('keeps default selections when configuration changes before initialization', async () => {
    const { rerender } = render(
        <Combobox aria-label="Tags" defaultValue="editor">
            <ComboboxOption value="editor">Editor</ComboboxOption>
        </Combobox>
    );
    rerender(
        <Combobox aria-label="Tags" defaultValue="editor" searchNormalize>
            <ComboboxOption value="editor">Editor</ComboboxOption>
        </Combobox>
    );

    const input = screen.getByLabelText('Tags') as HTMLInputElement;
    await waitFor(() => assert.equal(input.value, 'Editor'));
});

it('filters and selects options inside labeled groups', async () => {
    const changed = mock.fn();
    const { container } = render(
        <Combobox aria-label="Country" searchNormalize onChange={changed}>
            <ComboboxGroup label="Americas">
                <ComboboxOption value="ca">Canada</ComboboxOption>
                <ComboboxOption value="br">São Paulo</ComboboxOption>
            </ComboboxGroup>
            <ComboboxGroup label="Europe">
                <ComboboxOption value="fr">France</ComboboxOption>
            </ComboboxGroup>
        </Combobox>
    );
    const input = screen.getByLabelText('Country') as HTMLInputElement;
    await waitFor(() => assert.equal(input.getAttribute('role'), 'combobox'));

    fireEvent.input(input, { target: { value: 'sao' } });
    const canada = container.querySelector<HTMLElement>('[data-bs-value="ca"]')!;
    const brazil = container.querySelector<HTMLElement>('[data-bs-value="br"]')!;

    assert.equal(canada.style.display, 'none');
    assert.equal(brazil.style.display, '');
    assert.equal(brazil.closest('[role="group"]')?.getAttribute('aria-label'), 'Americas');

    fireEvent.click(brazil);
    assert.equal(input.value, 'São Paulo');
    assert.equal(changed.mock.calls[0].arguments[0], 'br');
});

it('exposes cancelable item events, chip selection, and popup lifecycle events', async () => {
    const ref = createRef<Combobox>();
    const added = mock.fn();
    const removed = mock.fn();
    const selected = mock.fn();
    const changed = mock.fn();
    const shown = mock.fn();
    const hidden = mock.fn();
    const { rerender, unmount } = render(
        <Combobox
            ref={ref}
            aria-label="Tags"
            multiple
            onAdd={added}
            onRemove={removed}
            onChipSelect={selected}
            onChange={changed}
            onShown={shown}
            onHidden={hidden}
        >
            <ComboboxOption value="one">One</ComboboxOption>
        </Combobox>
    );
    await waitFor(() => assert.deepEqual(ref.current?.getValues(), []));

    const chip = ref.current!.add('one')!;
    assert.equal(added.mock.calls[0].arguments[0].value, 'one');
    assert.equal(changed.mock.calls[0].arguments[1].item.dataset.bsValue, 'one');

    ref.current!.selectChip(chip);
    assert.deepEqual(selected.mock.calls.at(-1)?.arguments[0].selected, ['one']);

    assert.equal(ref.current!.remove('one'), true);
    assert.equal(removed.mock.calls[0].arguments[0].value, 'one');

    rerender(
        <Combobox
            ref={ref}
            aria-label="Tags"
            multiple
            searchNormalize
            onAdd={event => event.preventDefault()}
            onShow={event => event.preventDefault()}
            onShown={shown}
            onHidden={hidden}
        >
            <ComboboxOption value="one">One</ComboboxOption>
        </Combobox>
    );
    await waitFor(() => assert.ok(ref.current?.add('one') === null));
    await ref.current!.show();
    assert.equal(shown.mock.callCount(), 0);

    rerender(
        <Combobox
            ref={ref}
            aria-label="Tags"
            multiple
            searchNormalize
            onRemove={event => event.preventDefault()}
            onHide={event => event.preventDefault()}
            onShown={shown}
            onHidden={hidden}
        >
            <ComboboxOption value="one">One</ComboboxOption>
        </Combobox>
    );
    ref.current!.add('one');
    assert.equal(ref.current!.remove('one'), false);

    await ref.current!.show();
    await waitFor(() => assert.equal(shown.mock.callCount(), 1));
    await ref.current!.hide();
    assert.equal(hidden.mock.callCount(), 0);

    rerender(
        <Combobox
            ref={ref}
            aria-label="Tags"
            multiple
            searchNormalize
            onShown={shown}
            onHidden={hidden}
        >
            <ComboboxOption value="one">One</ComboboxOption>
        </Combobox>
    );
    await ref.current!.hide();
    await waitFor(() => assert.equal(hidden.mock.callCount(), 1));

    unmount();
    assert.equal(ref.current, null);
});

it('commits editable choices and submits repeated values without splitting commas', async () => {
    const changed = mock.fn();
    const { container, unmount } = render(
        <form aria-label="Preferences">
            <Combobox name="interests" aria-label="Interests" multiple onChange={changed}>
                <ComboboxOption value="art,music">Art and music</ComboboxOption>
                <ComboboxOption value="design">Design</ComboboxOption>
            </Combobox>
        </form>
    );
    const input = screen.getByLabelText('Interests') as HTMLInputElement;
    await waitFor(() => assert.equal(input.getAttribute('role'), 'combobox'));

    fireEvent.click(container.querySelector('[data-bs-value="art,music"]')!);
    fireEvent.click(container.querySelector('[data-bs-value="design"]')!);

    assert.deepEqual(
        changed.mock.calls.map(call => call.arguments[0]),
        [['art,music'], ['art,music', 'design']]
    );
    assert.deepEqual(
        new window.FormData(screen.getByRole('form') as HTMLFormElement).getAll('interests'),
        ['art,music', 'design']
    );
    assert.ok(screen.getByRole('button', { name: 'Remove Art and music' }));

    unmount();
    assert.equal(container.querySelector('.chip'), null);
});

it('creates custom values only on commit, deduplicates and honors limits', async () => {
    const changed = mock.fn();
    const { container } = render(
        <Combobox
            name="tags"
            aria-label="Tags"
            multiple
            allowCustom
            maxItems={2}
            onChange={changed}
        />
    );
    const input = screen.getByLabelText('Tags') as HTMLInputElement;
    await waitFor(() => assert.equal(input.getAttribute('role'), 'combobox'));

    fireEvent.input(input, { target: { value: 'one,two' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.input(input, { target: { value: 'one,two' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.input(input, { target: { value: 'three' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.input(input, { target: { value: 'extra' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    assert.deepEqual(
        changed.mock.calls.map(call => call.arguments[0]),
        [['one,two'], ['one,two', 'three']]
    );
    assert.equal(container.querySelectorAll('.chip').length, 2);
});

it('synchronizes controlled values and restores initial selection on reset', async () => {
    const changed = mock.fn();
    const { container, rerender } = render(
        <form aria-label="Selection">
            <Combobox name="role" aria-label="Role" defaultValue="editor" onChange={changed}>
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    const input = screen.getByLabelText('Role') as HTMLInputElement;
    await waitFor(() => assert.equal(input.value, 'Editor'));

    fireEvent.click(container.querySelector('[data-bs-value="admin"]')!);
    assert.equal(input.value, 'Admin');

    fireEvent.reset(screen.getByRole('form'));
    await waitFor(() => assert.equal(input.value, 'Editor'));

    rerender(
        <form aria-label="Selection">
            <Combobox name="role" aria-label="Role" value="admin" onChange={changed}>
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    assert.equal(input.value, 'Admin');
    fireEvent.click(container.querySelector('[data-bs-value="editor"]')!);
    await waitFor(() => assert.equal(input.value, 'Admin'));
    assert.equal(changed.mock.calls.at(-1)?.arguments[0], 'editor');

    fireEvent.reset(screen.getByRole('form'));
    await new Promise(resolve => window.setTimeout(resolve, 10));
    assert.equal(input.value, 'Admin');
});

it('binds an existing field and preserves it when disposed', async () => {
    const { container, unmount } = render(
        <form aria-label="Profile">
            <input id="existing" type="hidden" name="role" defaultValue="ignored" />
            <Combobox input="#existing" aria-label="Role" defaultValue="editor">
                <ComboboxOption value="editor">Editor</ComboboxOption>
            </Combobox>
        </form>
    );
    const existing = container.querySelector<HTMLInputElement>('#existing')!;
    await waitFor(() => assert.equal(existing.value, 'editor'));

    unmount();
    assert.equal(existing.value, 'editor');
});

it('accepts explicit separators and does not commit on blur by default', async () => {
    const changed = mock.fn();
    render(<Combobox aria-label="Tags" multiple allowCustom separator="," onChange={changed} />);
    const input = screen.getByLabelText('Tags') as HTMLInputElement;
    await waitFor(() => assert.equal(input.getAttribute('role'), 'combobox'));

    fireEvent.input(input, { target: { value: 'one,' } });
    fireEvent.input(input, { target: { value: 'unfinished' } });
    fireEvent.blur(input);

    assert.deepEqual(
        changed.mock.calls.map(call => call.arguments[0]),
        [['one']]
    );
});

it('retains the selected values when plugin options change', async () => {
    const { rerender } = render(
        <Combobox aria-label="Tags" multiple allowCustom defaultValue={['React']} />
    );
    await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Remove React' })));

    rerender(
        <Combobox aria-label="Tags" multiple allowCustom defaultValue={['React']} maxItems={3} />
    );

    await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Remove React' })));
});

it('retains the original reset selection when configuration changes', async () => {
    const ref = createRef<Combobox>();
    const { container, rerender } = render(
        <form aria-label="Profile">
            <Combobox ref={ref} name="role" aria-label="Role" defaultValue="editor">
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    const input = screen.getByLabelText('Role') as HTMLInputElement;
    await waitFor(() => assert.equal(input.value, 'Editor'));

    fireEvent.click(container.querySelector('[data-bs-value="admin"]')!);
    rerender(
        <form aria-label="Profile">
            <Combobox ref={ref} name="role" aria-label="Role" defaultValue="editor" searchNormalize>
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </form>
    );
    await waitFor(() => assert.deepEqual(ref.current?.getValues(), ['admin']));
    fireEvent.reset(screen.getByRole('form'));

    await waitFor(() => assert.equal(input.value, 'Editor'));
});

it('restores a controlled value when its provided input belongs to another form', async () => {
    const { container, rerender } = render(
        <>
            <form id="external" aria-label="External">
                <input id="provided" type="hidden" name="role" />
            </form>
            <Combobox input="#provided" aria-label="Role" value="editor">
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </>
    );
    const input = screen.getByLabelText('Role') as HTMLInputElement;
    await waitFor(() => assert.equal(input.value, 'Editor'));

    rerender(
        <>
            <form id="external" aria-label="External">
                <input id="provided" type="hidden" name="role" />
            </form>
            <Combobox input="#provided" aria-label="Role" value="admin">
                <ComboboxOption value="editor">Editor</ComboboxOption>
                <ComboboxOption value="admin">Admin</ComboboxOption>
            </Combobox>
        </>
    );
    assert.equal(input.value, 'Admin');
    fireEvent.reset(screen.getByRole('form'));
    await new Promise(resolve => window.setTimeout(resolve, 10));

    assert.equal(input.value, 'Admin');
    assert.equal(container.querySelector<HTMLInputElement>('#provided')?.value, 'admin');
});

it('uses the option label rather than its description for the editor and chips', async () => {
    render(
        <Combobox aria-label="Roles" multiple defaultValue={['editor']}>
            <ComboboxOption value="editor" description="Can edit content">
                Editor
            </ComboboxOption>
        </Combobox>
    );
    await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Remove Editor' })));
});

it('honors canceled removal and disables submission when the editor is disabled', async () => {
    const { container, rerender } = render(
        <form aria-label="Profile">
            <Combobox name="role" aria-label="Role" multiple defaultValue={['editor']}>
                <ComboboxOption value="editor">Editor</ComboboxOption>
            </Combobox>
        </form>
    );
    const input = screen.getByLabelText('Role') as HTMLInputElement;
    await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Remove Editor' })));

    input.parentElement!.addEventListener('remove.bs.combobox', event => event.preventDefault());
    fireEvent.click(screen.getByRole('button', { name: 'Remove Editor' }));

    assert.ok(screen.getByRole('button', { name: 'Remove Editor' }));

    rerender(
        <form aria-label="Profile">
            <Combobox name="role" aria-label="Role" multiple defaultValue={['editor']} disabled>
                <ComboboxOption value="editor">Editor</ComboboxOption>
            </Combobox>
        </form>
    );
    await waitFor(() =>
        assert.deepEqual(
            new window.FormData(screen.getByRole('form') as HTMLFormElement).getAll('role'),
            []
        )
    );
    assert.equal(container.querySelector<HTMLInputElement>('.combobox-input')?.disabled, true);
});
