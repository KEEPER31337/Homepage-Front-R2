import type { EditorCommand } from './editor';

const INDENT = '  ';

export const indent: EditorCommand = ({ value, selectionStart, selectionEnd }) => {
  const caret = selectionStart + INDENT.length;
  return {
    value: value.slice(0, selectionStart) + INDENT + value.slice(selectionEnd),
    selectionStart: caret,
    selectionEnd: caret,
  };
};

export const insertBlock =
  (block: string): EditorCommand =>
  ({ value, selectionStart, selectionEnd }) => {
    const prefix = selectionStart > 0 && value[selectionStart - 1] !== '\n' ? '\n' : '';
    const suffix = selectionEnd < value.length && value[selectionEnd] !== '\n' ? '\n' : '';
    const inserted = `${prefix}${block}${suffix}`;
    const nextValue = value.slice(0, selectionStart) + inserted + value.slice(selectionEnd);
    const caret = selectionStart + prefix.length + block.length;

    return {
      value: nextValue,
      selectionStart: caret,
      selectionEnd: caret,
    };
  };
