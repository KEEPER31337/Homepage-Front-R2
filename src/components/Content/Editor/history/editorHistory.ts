export type SelectionDirection = 'forward' | 'backward' | 'none';

export interface EditorSnapshot {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  selectionDirection: SelectionDirection;
}

interface HistoryStep {
  before: EditorSnapshot;
  after: EditorSnapshot;
}

interface RecordInput {
  before: EditorSnapshot;
  after: EditorSnapshot;
  inputType?: string;
  time: number;
}

type TypingKind = 'insert' | 'deleteBackward' | 'deleteForward';

interface TypingGroup {
  kind: TypingKind;
  time: number;
}

const MAX_STEPS = 100;
const MERGE_WINDOW_MS = 1000;

function getTypingKind(inputType: string | undefined): TypingKind | null {
  if (!inputType) return null;
  if (
    inputType === 'insertText' ||
    inputType === 'insertLineBreak' ||
    inputType === 'insertParagraph' ||
    inputType.includes('Composition')
  ) {
    return 'insert';
  }
  if (inputType === 'deleteContentBackward') return 'deleteBackward';
  if (inputType === 'deleteContentForward') return 'deleteForward';
  return null;
}

function pushBounded(stack: HistoryStep[], step: HistoryStep): void {
  stack.push(step);
  if (stack.length > MAX_STEPS) stack.shift();
}

export function createEditorHistory() {
  const undoStack: HistoryStep[] = [];
  const redoStack: HistoryStep[] = [];
  let group: TypingGroup | null = null;

  const push = (before: EditorSnapshot, after: EditorSnapshot) => {
    if (before.value === after.value) return;

    redoStack.length = 0;
    group = null;
    pushBounded(undoStack, { before, after });
  };

  const record = ({ before, after, inputType, time }: RecordInput) => {
    if (before.value === after.value) return;

    const kind = getTypingKind(inputType);
    if (!kind) {
      push(before, after);
      return;
    }

    redoStack.length = 0;
    const last = undoStack[undoStack.length - 1];
    const isLineBreak = inputType === 'insertLineBreak' || inputType === 'insertParagraph';
    const canMerge =
      group !== null &&
      last !== undefined &&
      group.kind === kind &&
      time - group.time < MERGE_WINDOW_MS &&
      before.value === last.after.value &&
      before.selectionStart === last.after.selectionStart &&
      before.selectionStart === before.selectionEnd &&
      !isLineBreak;

    if (canMerge) {
      last.after = after;
      // 한글 조합이 취소돼 원래 값으로 돌아오면 빈 단계를 남기지 않음
      if (last.before.value === after.value) {
        undoStack.pop();
        group = null;
        return;
      }
    } else {
      pushBounded(undoStack, { before, after });
    }

    group = { kind, time };
  };

  const undo = (): EditorSnapshot | null => {
    group = null;
    const step = undoStack.pop();
    if (!step) return null;

    pushBounded(redoStack, step);
    return step.before;
  };

  const redo = (): EditorSnapshot | null => {
    group = null;
    const step = redoStack.pop();
    if (!step) return null;

    pushBounded(undoStack, step);
    return step.after;
  };

  const clear = () => {
    undoStack.length = 0;
    redoStack.length = 0;
    group = null;
  };

  return { push, record, undo, redo, clear };
}
