import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createEditorHistory } from './editorHistory.ts';

function snap(value, selectionStart = value.length, selectionEnd = selectionStart, selectionDirection = 'none') {
  return { value, selectionStart, selectionEnd, selectionDirection };
}

describe('editorHistory', () => {
  it('undo/redo 왕복 시 선택 영역을 복원하고 clear로 비운다', () => {
    const history = createEditorHistory();
    const before = snap('hello world', 6, 11, 'backward');
    const after = snap('hello **world**', 8, 13, 'forward');

    assert.equal(history.undo(), null);
    assert.equal(history.redo(), null);

    history.push(before, after);
    assert.deepEqual(history.undo(), before);
    assert.equal(history.undo(), null);
    assert.deepEqual(history.redo(), after);
    assert.equal(history.redo(), null);

    history.clear();
    assert.equal(history.undo(), null);
    assert.equal(history.redo(), null);
  });

  it('스택 상한은 100단계이며 초과 시 가장 오래된 단계부터 버린다', () => {
    const history = createEditorHistory();
    for (let i = 0; i < 105; i += 1) {
      history.push(snap(`v${i}`), snap(`v${i + 1}`));
    }

    let count = 0;
    let oldest = null;
    for (let s = history.undo(); s !== null; s = history.undo()) {
      oldest = s;
      count += 1;
    }

    assert.equal(count, 100);
    assert.deepEqual(oldest, snap('v5'));
  });

  it('undo 후 새 편집을 기록하면 redo 스택을 비운다', () => {
    const history = createEditorHistory();
    history.push(snap(''), snap('a'));
    history.push(snap('a'), snap('ab'));

    assert.deepEqual(history.undo(), snap('a'));
    history.record({ before: snap('a'), after: snap('ac'), inputType: 'insertText', time: 100 });
    assert.equal(history.redo(), null);

    assert.deepEqual(history.undo(), snap('a'));
    history.push(snap('a'), snap('ad'));
    assert.equal(history.redo(), null);
  });

  it('값이 변하지 않으면 기록하지 않고 redo 스택을 유지한다', () => {
    const history = createEditorHistory();
    history.push(snap(''), snap('a'));
    assert.deepEqual(history.undo(), snap(''));

    history.push(snap(''), snap('', 0, 0, 'forward'));
    history.record({ before: snap(''), after: snap(''), inputType: 'insertCompositionText', time: 100 });

    assert.equal(history.undo(), null);
    assert.deepEqual(history.redo(), snap('a'));
  });

  it('연속 타이핑은 999ms 간격까지 묶이고 1000ms 간격이면 새 단계가 된다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('a'), inputType: 'insertText', time: 0 });
    history.record({ before: snap('a'), after: snap('ab'), inputType: 'insertText', time: 999 });
    history.record({ before: snap('ab'), after: snap('abc'), inputType: 'insertText', time: 1999 });

    assert.deepEqual(history.undo(), snap('ab'));
    assert.deepEqual(history.undo(), snap(''));
    assert.equal(history.undo(), null);
  });

  it('입력, Backspace, Delete는 서로 다른 종류라 새 단계를 시작한다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('abc'), inputType: 'insertText', time: 0 });
    history.record({
      before: snap('abc', 2, 2),
      after: snap('ac', 1, 1),
      inputType: 'deleteContentBackward',
      time: 100,
    });
    history.record({ before: snap('ac', 1, 1), after: snap('a', 1, 1), inputType: 'deleteContentForward', time: 200 });

    assert.deepEqual(history.undo(), snap('ac', 1, 1));
    assert.deepEqual(history.undo(), snap('abc', 2, 2));
    assert.deepEqual(history.undo(), snap(''));
  });

  it('캐럿을 다른 위치로 옮긴 뒤 입력하면 새 단계가 된다', () => {
    const history = createEditorHistory();
    history.record({ before: snap('ab'), after: snap('abc'), inputType: 'insertText', time: 0 });
    history.record({ before: snap('abc', 1, 1), after: snap('aXbc', 2, 2), inputType: 'insertText', time: 100 });

    assert.deepEqual(history.undo(), snap('abc', 1, 1));
    assert.deepEqual(history.undo(), snap('ab'));
  });

  it('줄바꿈 예시(abc → Enter → xy): 첫 undo는 abc, 두 번째는 빈 값이다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('a'), inputType: 'insertText', time: 0 });
    history.record({ before: snap('a'), after: snap('ab'), inputType: 'insertText', time: 100 });
    history.record({ before: snap('ab'), after: snap('abc'), inputType: 'insertText', time: 200 });
    history.record({ before: snap('abc'), after: snap('abc\n'), inputType: 'insertLineBreak', time: 300 });
    history.record({ before: snap('abc\n'), after: snap('abc\nx'), inputType: 'insertText', time: 400 });
    history.record({ before: snap('abc\nx'), after: snap('abc\nxy'), inputType: 'insertText', time: 500 });

    assert.deepEqual(history.undo(), snap('abc'));
    assert.deepEqual(history.undo(), snap(''));
    assert.equal(history.undo(), null);
  });

  it('선택 영역을 덮어쓰는 입력은 새 단계를 시작하고 이후 타이핑이 여기에 묶인다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('ab'), inputType: 'insertText', time: 0 });
    history.record({ before: snap('ab', 0, 2), after: snap('X', 1, 1), inputType: 'insertText', time: 100 });
    history.record({ before: snap('X', 1, 1), after: snap('XY', 2, 2), inputType: 'insertText', time: 200 });

    assert.deepEqual(history.undo(), snap('ab', 0, 2));
    assert.deepEqual(history.undo(), snap(''));
  });

  it('붙여넣기, 잘라내기, 드롭, 미분류 inputType과 push는 독립 단계이며 이후 타이핑과 묶이지 않는다', () => {
    const types = [
      'insertFromPaste',
      'deleteByCut',
      'insertFromDrop',
      'deleteByDrag',
      'insertReplacementText',
      'deleteWordBackward',
      'unknownType',
      undefined,
    ];

    for (const inputType of types) {
      const history = createEditorHistory();
      history.record({ before: snap(''), after: snap('a'), inputType: 'insertText', time: 0 });
      history.record({ before: snap('a'), after: snap('aX'), inputType, time: 100 });
      history.record({ before: snap('aX'), after: snap('aXy'), inputType: 'insertText', time: 200 });

      assert.deepEqual(history.undo(), snap('aX'));
      assert.deepEqual(history.undo(), snap('a'));
      assert.deepEqual(history.undo(), snap(''));
    }

    const pushed = createEditorHistory();
    pushed.record({ before: snap(''), after: snap('a'), inputType: 'insertText', time: 0 });
    pushed.push(snap('a'), snap('**a**'));
    pushed.record({ before: snap('**a**'), after: snap('**a**b'), inputType: 'insertText', time: 100 });

    assert.deepEqual(pushed.undo(), snap('**a**'));
    assert.deepEqual(pushed.undo(), snap('a'));
    assert.deepEqual(pushed.undo(), snap(''));
  });

  it('한글 조합의 연속 insertCompositionText와 일반 타이핑은 한 단계로 묶인다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('ㄱ'), inputType: 'insertCompositionText', time: 0 });
    history.record({ before: snap('ㄱ'), after: snap('가'), inputType: 'insertCompositionText', time: 100 });
    history.record({ before: snap('가'), after: snap('간'), inputType: 'insertCompositionText', time: 200 });
    history.record({ before: snap('간'), after: snap('가나'), inputType: 'insertCompositionText', time: 300 });
    history.record({ before: snap('가나'), after: snap('가나!'), inputType: 'insertText', time: 400 });

    assert.deepEqual(history.undo(), snap(''));
    assert.equal(history.undo(), null);
    assert.deepEqual(history.redo(), snap('가나!'));
  });

  it('조합 중간에 값 변화가 없는 입력이 끼어들어도 한 단계로 유지된다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('ㄱ'), inputType: 'insertCompositionText', time: 0 });
    history.record({ before: snap('ㄱ'), after: snap('ㄱ'), inputType: 'insertCompositionText', time: 50 });
    history.record({ before: snap('ㄱ'), after: snap('가'), inputType: 'insertCompositionText', time: 100 });
    history.record({ before: snap('가'), after: snap('가'), inputType: 'insertCompositionText', time: 150 });
    history.record({ before: snap('가'), after: snap('가'), inputType: undefined, time: 160 });
    history.record({ before: snap('가'), after: snap('가나'), inputType: 'insertCompositionText', time: 200 });

    assert.deepEqual(history.undo(), snap(''));
    assert.equal(history.undo(), null);
  });

  it('조합이 취소돼 원래 값으로 돌아오면 단계를 남기지 않는다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('ㄱ'), inputType: 'insertCompositionText', time: 0 });
    history.record({ before: snap('ㄱ'), after: snap(''), inputType: 'insertCompositionText', time: 100 });

    assert.equal(history.undo(), null);
  });

  it('undo와 redo는 스택이 비어 있어도 진행 중인 타이핑 묶음을 닫는다', () => {
    const history = createEditorHistory();
    history.record({ before: snap(''), after: snap('a'), inputType: 'insertText', time: 0 });
    assert.equal(history.redo(), null);
    history.record({ before: snap('a'), after: snap('ab'), inputType: 'insertText', time: 100 });

    assert.deepEqual(history.undo(), snap('a'));
    assert.deepEqual(history.redo(), snap('ab'));
    history.record({ before: snap('ab'), after: snap('abc'), inputType: 'insertText', time: 200 });

    assert.deepEqual(history.undo(), snap('ab'));
    assert.deepEqual(history.undo(), snap('a'));
    assert.deepEqual(history.undo(), snap(''));
  });
});
