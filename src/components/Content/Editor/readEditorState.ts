import type { EditorSnapshot } from './history/editorHistory';

export function readEditorState(textarea: HTMLTextAreaElement): EditorSnapshot {
  return {
    value: textarea.value,
    selectionStart: textarea.selectionStart,
    selectionEnd: textarea.selectionEnd,
    selectionDirection: textarea.selectionDirection,
  };
}
