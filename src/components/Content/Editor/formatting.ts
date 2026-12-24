export interface EditorState {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export type HeadingLevel = 1 | 2 | 3 | 4;

type Command = (state: EditorState) => EditorState;

const COMMANDS = {
  heading1: (state) => toggleHeading(state, 1),
  heading2: (state) => toggleHeading(state, 2),
  heading3: (state) => toggleHeading(state, 3),
  heading4: (state) => toggleHeading(state, 4),
  bold: (state) => toggleInline(state, BOLD),
  italic: (state) => toggleInline(state, ITALIC),
  strike: (state) => toggleInline(state, STRIKE),
  blockquote: toggleBlockquote,
  link: insertLink,
  'code-block': insertCodeBlock,
} satisfies Record<string, Command>;

export type Format = keyof typeof COMMANDS;

export function applyFormat(state: EditorState, format: Format): EditorState {
  return COMMANDS[format](state);
}

function splice(value: string, start: number, end: number, text: string): string {
  return value.slice(0, start) + text + value.slice(end);
}

function trimSelection({ value, selectionStart, selectionEnd }: EditorState) {
  const selected = value.slice(selectionStart, selectionEnd);
  const start = selectionStart + selected.length - selected.trimStart().length;
  const end = Math.max(start, selectionStart + selected.trimEnd().length);
  return { start, end };
}

function selectionEndWithoutNewline({ value, selectionStart, selectionEnd }: EditorState): number {
  return selectionEnd > selectionStart && value[selectionEnd - 1] === '\n' ? selectionEnd - 1 : selectionEnd;
}

function selectedLineRange(state: EditorState) {
  const { value, selectionStart } = state;
  const start = selectionStart === 0 ? 0 : value.lastIndexOf('\n', selectionStart - 1) + 1;
  const newline = value.indexOf('\n', selectionEndWithoutNewline(state));
  return { start, end: newline === -1 ? value.length : newline };
}

interface LinePrefixSpec {
  matchPrefix: (line: string) => string;
  isApplied: (line: string) => boolean;
  prefix: string;
}

interface LineChange {
  text: string;
  oldPrefixLength: number;
  newPrefixLength: number;
}

function mapLineOffset(
  offset: number,
  oldLineStart: number,
  newLineStart: number,
  oldPrefixLength: number,
  newPrefixLength: number,
): number {
  const offsetInLine = offset - oldLineStart;
  if (offsetInLine < oldPrefixLength) {
    return newLineStart + newPrefixLength;
  }
  return newLineStart + offsetInLine + (newPrefixLength - oldPrefixLength);
}

function toggleLinePrefix(state: EditorState, spec: LinePrefixSpec): EditorState {
  const { value, selectionStart, selectionEnd } = state;
  const { start, end } = selectedLineRange(state);
  const lines = value.slice(start, end).split('\n');

  const hasNonEmpty = lines.some((line) => line.trim() !== '');
  const isTarget = (line: string) => !hasNonEmpty || line.trim() !== '';
  const shouldRemove = lines.every((line) => !isTarget(line) || spec.isApplied(line));

  const changes: LineChange[] = lines.map((line) => {
    if (!isTarget(line)) {
      return { text: line, oldPrefixLength: 0, newPrefixLength: 0 };
    }

    const existing = spec.matchPrefix(line);
    const body = line.slice(existing.length);
    const nextPrefix = shouldRemove ? '' : spec.prefix;

    return {
      text: nextPrefix + body,
      oldPrefixLength: existing.length,
      newPrefixLength: nextPrefix.length,
    };
  });

  const nextBlock = changes.map((change) => change.text).join('\n');
  const first = changes[0];
  const nextStart = mapLineOffset(selectionStart, start, start, first.oldPrefixLength, first.newPrefixLength);

  let nextEnd: number;
  if (selectionStart === selectionEnd) {
    nextEnd = nextStart;
  } else if (selectionEnd === end + 1) {
    nextEnd = start + nextBlock.length + 1;
  } else {
    const lastOldLine = lines[lines.length - 1];
    const last = changes[changes.length - 1];
    const lastOldStart = end - lastOldLine.length;
    const lastNewStart = start + nextBlock.length - last.text.length;
    nextEnd = Math.max(
      nextStart,
      mapLineOffset(selectionEnd, lastOldStart, lastNewStart, last.oldPrefixLength, last.newPrefixLength),
    );
  }

  return {
    value: splice(value, start, end, nextBlock),
    selectionStart: nextStart,
    selectionEnd: nextEnd,
  };
}

const HEADING_PREFIX = /^ {0,3}(#{1,6})(?:[ \t]+|$)/;
const BLOCKQUOTE_PREFIX = /^ {0,3}>[ \t]?/;

function toggleHeading(state: EditorState, level: HeadingLevel): EditorState {
  return toggleLinePrefix(state, {
    matchPrefix: (line) => HEADING_PREFIX.exec(line)?.[0] ?? '',
    isApplied: (line) => HEADING_PREFIX.exec(line)?.[1].length === level,
    prefix: `${'#'.repeat(level)} `,
  });
}

function toggleBlockquote(state: EditorState): EditorState {
  return toggleLinePrefix(state, {
    matchPrefix: (line) => BLOCKQUOTE_PREFIX.exec(line)?.[0] ?? '',
    isApplied: (line) => BLOCKQUOTE_PREFIX.test(line),
    prefix: '> ',
  });
}

const INLINE_PLACEHOLDER = '텍스트';

interface InlineStyle {
  marker: string;
  isApplied: (run: number) => boolean;
}

const BOLD: InlineStyle = { marker: '**', isApplied: (run) => run >= 2 };
// 굵게(**)와 구분하기 위해 기울임은 *가 홀수 개(1, 3, ...)일 때만 적용으로 판정
const ITALIC: InlineStyle = { marker: '*', isApplied: (run) => run % 2 === 1 };
const STRIKE: InlineStyle = { marker: '~~', isApplied: (run) => run >= 2 };

function leadingRun(text: string, char: string): number {
  let run = 0;
  while (text[run] === char) run++;
  return run;
}

function trailingRun(text: string, char: string): number {
  let run = 0;
  while (text[text.length - 1 - run] === char) run++;
  return run;
}

function toggleInline(state: EditorState, { marker, isApplied }: InlineStyle): EditorState {
  const { value } = state;
  const { start, end } = trimSelection(state);
  const char = marker[0];
  const { length } = marker;

  if (start === end) {
    return {
      value: splice(value, start, end, marker + INLINE_PLACEHOLDER + marker),
      selectionStart: start + length,
      selectionEnd: start + length + INLINE_PLACEHOLDER.length,
    };
  }

  const selected = value.slice(start, end);
  const lead = leadingRun(selected, char);
  const trail = trailingRun(selected, char);

  if (lead + trail < selected.length && isApplied(lead) && isApplied(trail)) {
    const unwrapped = selected.slice(length, -length);
    return {
      value: splice(value, start, end, unwrapped),
      selectionStart: start,
      selectionEnd: start + unwrapped.length,
    };
  }

  const before = trailingRun(value.slice(0, start), char);
  const after = leadingRun(value.slice(end), char);

  if (isApplied(before) && isApplied(after)) {
    return {
      value: splice(value, start - length, end + length, selected),
      selectionStart: start - length,
      selectionEnd: end - length,
    };
  }

  return {
    value: splice(value, start, end, marker + selected + marker),
    selectionStart: start + length,
    selectionEnd: end + length,
  };
}

const HTTP_URL = /^https?:\/\/\S+$/i;

function insertLink(state: EditorState): EditorState {
  const { value } = state;
  const { start, end } = trimSelection(state);
  const selected = value.slice(start, end);

  if (!selected) {
    return {
      value: splice(value, start, end, '[]()'),
      selectionStart: start + 1,
      selectionEnd: start + 1,
    };
  }

  if (HTTP_URL.test(selected)) {
    return {
      value: splice(value, start, end, `[](${selected})`),
      selectionStart: start + 1,
      selectionEnd: start + 1,
    };
  }

  const caret = start + `[${selected}](`.length;
  return {
    value: splice(value, start, end, `[${selected}]()`),
    selectionStart: caret,
    selectionEnd: caret,
  };
}

function codeFence(content: string): string {
  const runs = content.match(/`+/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0);
  return '`'.repeat(Math.max(3, longest + 1));
}

function insertCodeBlock(state: EditorState): EditorState {
  const { value, selectionStart: start } = state;
  const end = selectionEndWithoutNewline(state);
  const selected = value.slice(start, end);
  const fence = codeFence(selected);

  const leadingNewline = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
  const trailingNewline = end < value.length && value[end] !== '\n' ? '\n' : '';
  const opening = `${leadingNewline}${fence}\n`;
  const closing = `\n${fence}${trailingNewline}`;
  const contentStart = start + opening.length;

  return {
    value: splice(value, start, end, opening + selected + closing),
    selectionStart: contentStart,
    selectionEnd: contentStart + selected.length,
  };
}
