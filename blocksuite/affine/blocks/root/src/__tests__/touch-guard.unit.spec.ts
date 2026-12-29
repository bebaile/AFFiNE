import { describe, expect, test } from 'vitest';

import {
  isEditableTouchTarget,
  shouldPreventEdgelessTouchDefault,
} from '../edgeless/touch-guard.js';

const createTarget = (html: string): Element => {
  const container = document.createElement('div');
  container.innerHTML = html;
  return container.firstElementChild as Element;
};

describe('edgeless touch guard', () => {
  test('detects editable targets and their descendants', () => {
    expect(isEditableTouchTarget(createTarget('<input />'))).toBe(true);
    expect(isEditableTouchTarget(createTarget('<textarea></textarea>'))).toBe(
      true
    );
    expect(
      isEditableTouchTarget(
        createTarget('<div contenteditable="true"><span>text</span></div>')
          .firstElementChild
      )
    ).toBe(true);
    expect(isEditableTouchTarget(createTarget('<div>canvas</div>'))).toBe(
      false
    );
  });

  test('prevents touch defaults for drawing tools on canvas', () => {
    const target = createTarget('<div>canvas</div>');
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'brush',
        dragging: false,
        phase: 'start',
      })
    ).toBe(true);
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'brush',
        dragging: false,
        phase: 'move',
      })
    ).toBe(true);
  });

  test('keeps default tool taps native but prevents active drags', () => {
    const target = createTarget('<div>canvas</div>');
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'default',
        dragging: false,
        phase: 'start',
      })
    ).toBe(false);
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'default',
        dragging: false,
        phase: 'move',
      })
    ).toBe(false);
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'default',
        dragging: true,
        phase: 'move',
      })
    ).toBe(true);
  });

  test('never prevents editable targets', () => {
    const target = createTarget('<div contenteditable="true">note</div>');
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'brush',
        dragging: true,
        phase: 'start',
      })
    ).toBe(false);
    expect(
      shouldPreventEdgelessTouchDefault({
        target,
        toolName: 'brush',
        dragging: true,
        phase: 'move',
      })
    ).toBe(false);
  });
});
