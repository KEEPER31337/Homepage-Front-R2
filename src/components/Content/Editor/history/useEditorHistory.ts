import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { EditorState } from '../formatting';
import { readEditorState } from '../readEditorState';
import { createEditorHistory, type EditorSnapshot } from './editorHistory';

interface UseEditorHistoryOptions {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
}

export function useEditorHistory({ textareaRef, onChange }: UseEditorHistoryOptions) {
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

  const commitEdit = (next: EditorState) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const before = readEditorState(textarea);
    const after: EditorSnapshot = { ...next, selectionDirection: 'none' };
    history.push(before, after);
    applySnapshot(after);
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
    if (event.isComposing || event.altKey) return;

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

  return { commitEdit };
}
