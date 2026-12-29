export const EDITABLE_TOUCH_TARGET_SELECTOR =
  'input, textarea, [contenteditable="true"]';

const NON_DRAWING_TOOL_NAMES = new Set(['default', 'pan', 'frameNavigator']);

export type EdgelessTouchPhase = 'start' | 'move';

export function isEditableTouchTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }

  return !!target.closest(EDITABLE_TOUCH_TARGET_SELECTOR);
}

export function shouldPreventEdgelessTouchDefault({
  target,
  toolName,
  dragging,
  phase,
}: {
  target: EventTarget | null;
  toolName: string | undefined;
  dragging: boolean;
  phase: EdgelessTouchPhase;
}): boolean {
  if (isEditableTouchTarget(target)) {
    return false;
  }

  const isDrawingTool = !!toolName && !NON_DRAWING_TOOL_NAMES.has(toolName);

  if (phase === 'start') {
    return isDrawingTool;
  }

  return dragging || isDrawingTool;
}
