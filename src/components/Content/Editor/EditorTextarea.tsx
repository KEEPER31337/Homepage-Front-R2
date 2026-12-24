import React, { type ClipboardEvent, type KeyboardEvent, type Ref } from 'react';
import type { EditorState } from './formatting';
import { extractPastedImages } from './images/imageUploadUtils';

export interface EditorTextareaProps {
  value: string;
  placeholder?: string;
  disabled?: boolean;
  textareaRef?: Ref<HTMLTextAreaElement>;
  onChange: (value: string) => void;
  onCommitEdit: (next: EditorState) => void;
  onPasteImages?: (files: File[]) => void;
  onScroll?: (scrollTop: number, scrollHeight: number, clientHeight: number) => void;
}

const INDENT = '  ';

const EditorTextarea = ({
  value,
  placeholder = '내용을 입력해주세요.',
  disabled = false,
  textareaRef,
  onChange,
  onCommitEdit,
  onPasteImages,
  onScroll,
}: EditorTextareaProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab' || event.nativeEvent.isComposing) return;

    const textarea = event.currentTarget;
    const { selectionStart, selectionEnd, value: currentValue } = textarea;
    const nextCaret = selectionStart + INDENT.length;

    event.preventDefault();
    onCommitEdit({
      value: currentValue.slice(0, selectionStart) + INDENT + currentValue.slice(selectionEnd),
      selectionStart: nextCaret,
      selectionEnd: nextCaret,
    });
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onPasteImages) return;

    const images = extractPastedImages(event.clipboardData);
    if (images.length === 0) return;

    event.preventDefault();
    onPasteImages(images);
  };

  return (
    <textarea
      ref={textareaRef}
      className="min-h-0 w-full flex-1 resize-none border-0 bg-mainBlack px-5 py-4 font-mono text-sm leading-[1.7] text-zinc-100 outline-none [tab-size:2] placeholder:text-zinc-500"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onScroll={(event) => {
        const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
        onScroll?.(scrollTop, scrollHeight, clientHeight);
      }}
      spellCheck={false}
      aria-label="마크다운 본문 입력"
      placeholder={placeholder}
    />
  );
};

export default EditorTextarea;
