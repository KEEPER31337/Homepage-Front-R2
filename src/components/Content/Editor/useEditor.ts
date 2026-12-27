import { useEffect, useEffectEvent, useRef, useState, type ChangeEvent, type ClipboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { indent, insertBlock } from './commands';
import { readEditorState, type EditorCommand, type EditorSnapshot } from './editor';
import { applyFormat, type Format } from './formatting';
import { createEditorHistory } from './history/editorHistory';
import { extractPastedImages } from './images/imageUploadUtils';
import { useImageUpload } from './images/useImageUpload';

export function useEditor(value: string, onChange: (value: string) => void) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const uploadImages = useImageUpload();
  const [isUploading, setIsUploading] = useState(false);
  const [history] = useState(createEditorHistory);
  // 다음 편집이 일어나기 직전의 스냅샷
  const lastStateRef = useRef<EditorSnapshot | null>(null);

  const applySnapshot = (snapshot: EditorSnapshot) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    flushSync(() => onChange(snapshot.value));
    textarea.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd, snapshot.selectionDirection);
    lastStateRef.current = snapshot;
  };

  const execute = (command: EditorCommand) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const before = readEditorState(textarea);
    const after: EditorSnapshot = { ...command(before), selectionDirection: 'none' };
    history.push(before, after);
    applySnapshot(after);
  };

  const format = (type: Format) => {
    execute((state) => applyFormat(state, type));
    textareaRef.current?.focus({ preventScroll: true });
  };

  const insertImages = async (files: File[]) => {
    if (isUploading) return;
    const pending = uploadImages(files);
    if (!pending) return;

    setIsUploading(true);
    let markdown;
    try {
      markdown = await pending;
    } finally {
      // disabled 상태를 먼저 해제해야 포커스를 복원할 수 있다.
      if (textareaRef.current) flushSync(() => setIsUploading(false));
    }
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (markdown) execute(insertBlock(markdown));

    // 업로드 도중 다른 입력으로 이동한 경우 포커스를 유지한다.
    if (!document.activeElement || document.activeElement === document.body) {
      textarea.focus({ preventScroll: true });
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const images = extractPastedImages(event.clipboardData);
    if (!images.length) return;
    event.preventDefault();
    void insertImages(images);
  };

  const undo = () => {
    const prev = history.undo();
    if (prev) applySnapshot(prev);
  };

  const redo = () => {
    const next = history.redo();
    if (next) applySnapshot(next);
  };

  const onBeforeInput = useEffectEvent((event: InputEvent) => {
    if (event.inputType === 'historyUndo' || event.inputType === 'historyRedo') {
      event.preventDefault();
      if (event.inputType === 'historyUndo') undo();
      else redo();
      return;
    }

    const textarea = textareaRef.current;
    if (textarea) {
      lastStateRef.current = readEditorState(textarea);
    }
  });

  const onInput = useEffectEvent((event: Event) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const after = readEditorState(textarea);
    if (lastStateRef.current) {
      history.record({
        before: lastStateRef.current,
        after,
        inputType: event instanceof InputEvent ? event.inputType : undefined,
        time: event.timeStamp,
      });
    }
    lastStateRef.current = after;
  });

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      execute(indent);
      return;
    }
    if (event.altKey) return;

    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }

    if (event.ctrlKey && !event.metaKey && !event.shiftKey && key === 'y') {
      event.preventDefault();
      redo();
    }
  });

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    lastStateRef.current = readEditorState(textarea);

    const handleBeforeInput = (event: InputEvent) => onBeforeInput(event);
    const handleInput = (event: Event) => onInput(event);
    const handleKeyDown = (event: KeyboardEvent) => onKeyDown(event);

    textarea.addEventListener('beforeinput', handleBeforeInput);
    textarea.addEventListener('input', handleInput);
    textarea.addEventListener('keydown', handleKeyDown);
    return () => {
      textarea.removeEventListener('beforeinput', handleBeforeInput);
      textarea.removeEventListener('input', handleInput);
      textarea.removeEventListener('keydown', handleKeyDown);
    };
  }, [textareaRef]);

  return {
    textareaRef,
    format,
    insertImages,
    isUploading,
    textareaProps: {
      value,
      disabled: isUploading,
      onChange: (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.currentTarget.value),
      onPaste,
    },
  };
}
