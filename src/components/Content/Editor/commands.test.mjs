import assert from 'node:assert/strict';
import { it } from 'node:test';
import { indent, insertBlock } from './commands.ts';
import { applyFormat } from './formatting.ts';
import { createEditorHistory } from './history/editorHistory.ts';

function state(value, selectionStart, selectionEnd = selectionStart) {
  return { value, selectionStart, selectionEnd };
}

it('Tab은 선택된 텍스트를 공백 두 칸으로 바꾸고 커서를 옮긴다', () => {
  assert.deepEqual(indent(state('가나다', 1, 2)), state('가  다', 3));
});

it('블록 삽입은 필요한 줄바꿈만 추가하고 커서를 블록 끝에 둔다', () => {
  const insert = insertBlock('img');
  assert.deepEqual(insert(state('', 0)), state('img', 3));
  assert.deepEqual(insert(state('abc', 1, 2)), state('a\nimg\nc', 5));
  assert.deepEqual(insert(state('a\nb\nc', 2, 3)), state('a\nimg\nc', 5));
});

it('서식과 여러 이미지 삽입은 각각 한 단계로 되돌리고 선택 방향도 복원한다', () => {
  const history = createEditorHistory();
  const before = { ...state('hello', 0, 5), selectionDirection: 'backward' };
  const bold = { ...applyFormat(before, 'bold'), selectionDirection: 'none' };
  assert.equal(bold.value, '**hello**');
  const images = { ...insertBlock('![a](a)\n![b](b)')(bold), selectionDirection: 'none' };
  history.push(before, bold);
  history.push(bold, images);
  assert.deepEqual(history.undo(), bold);
  assert.deepEqual(history.undo(), before);
  assert.deepEqual(history.redo(), bold);
  assert.deepEqual(history.redo(), images);
});
