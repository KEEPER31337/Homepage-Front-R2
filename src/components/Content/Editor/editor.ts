export interface EditorState {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export type EditorCommand = (state: EditorState) => EditorState;

export interface EditorSnapshot extends EditorState {
  selectionDirection: HTMLTextAreaElement['selectionDirection'];
}

export function readEditorState(textarea: HTMLTextAreaElement): EditorSnapshot {
  return {
    value: textarea.value,
    selectionStart: textarea.selectionStart,
    selectionEnd: textarea.selectionEnd,
    selectionDirection: textarea.selectionDirection,
  };
}
