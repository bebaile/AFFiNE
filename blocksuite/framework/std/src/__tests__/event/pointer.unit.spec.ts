// @vitest-environment happy-dom
import { DisposableGroup } from '@blocksuite/global/disposable';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { PointerControl } from '../../event/control/pointer.js';
import type { UIEventDispatcher } from '../../event/dispatcher.js';

const createPointerControlFixture = () => {
  const host = document.createElement('div');
  host.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  (host as any).std = {
    dnd: {
      monitor: () => ({ dispose: () => {} }),
    },
  };
  document.body.append(host);

  const events: string[] = [];
  const run = vi.fn((name: string) => {
    events.push(name);
  });
  const dispatcher = {
    host,
    disposables: new DisposableGroup(),
    run,
  } as unknown as UIEventDispatcher;

  const control = new PointerControl(dispatcher);
  control.listen();

  return {
    control,
    dispatcher,
    events,
    host,
    run,
  };
};

const dispatchPointer = (
  target: EventTarget,
  type: string,
  init: PointerEventInit
) => {
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    isPrimary: true,
    pointerType: 'touch',
    ...init,
  });
  const maybeEvent = event as PointerEvent & { x?: number; y?: number };
  if (typeof maybeEvent.x !== 'number') {
    Object.defineProperty(event, 'x', { value: event.clientX });
    Object.defineProperty(event, 'y', { value: event.clientY });
  }
  target.dispatchEvent(event);
};

describe('PointerControl', () => {
  const fixtures: Array<{ control: PointerControl; host: HTMLElement }> = [];

  afterEach(() => {
    fixtures.forEach(({ control, host }) => {
      control.dispose();
      host.remove();
    });
    fixtures.length = 0;
  });

  test('ends an active drag on pointercancel and cleans listeners', () => {
    const fixture = createPointerControlFixture();
    fixtures.push(fixture);
    const { host, events } = fixture;

    dispatchPointer(host, 'pointerdown', { clientX: 10, clientY: 10 });
    events.length = 0;
    dispatchPointer(document, 'pointermove', { clientX: 30, clientY: 10 });
    expect(events).toEqual(['dragStart', 'dragMove']);

    dispatchPointer(document, 'pointercancel', { clientX: 30, clientY: 10 });
    expect(events).toEqual(['dragStart', 'dragMove', 'dragEnd']);

    dispatchPointer(document, 'pointermove', { clientX: 50, clientY: 10 });
    expect(events).toEqual(['dragStart', 'dragMove', 'dragEnd']);
  });

  test('can start a new drag after pointercancel', () => {
    const fixture = createPointerControlFixture();
    fixtures.push(fixture);
    const { host, events } = fixture;

    dispatchPointer(host, 'pointerdown', { clientX: 10, clientY: 10 });
    dispatchPointer(document, 'pointermove', { clientX: 30, clientY: 10 });
    dispatchPointer(document, 'pointercancel', { clientX: 30, clientY: 10 });

    events.length = 0;

    dispatchPointer(host, 'pointerdown', { clientX: 20, clientY: 20 });
    events.length = 0;
    dispatchPointer(document, 'pointermove', { clientX: 40, clientY: 20 });
    dispatchPointer(document, 'pointerup', { clientX: 40, clientY: 20 });

    expect(events).toEqual(['dragStart', 'dragMove', 'dragEnd']);
  });
});
