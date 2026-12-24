import { useState, type DragEvent } from 'react';

/** 편집기 내부 텍스트 드래그를 제외하고 외부 파일 드래그에만 반응하도록 확인 조건 */
const hasFilesInDrag = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');

export function useFileDrop(onFiles: (files: File[]) => void, disabled: boolean) {
  const [dragDepth, setDragDepth] = useState(0);

  /**
   * 파일이 편집 영역 위로 들어오면 드롭 오버레이를 띄웁니다.
   * 자식 요소 경계를 지날 때마다 dragenter/dragleave가 쌍으로 발생하므로 진입 깊이를 누적합니다.
   */
  const handleDragEnter = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    if (disabled) return;
    setDragDepth((depth) => depth + 1);
  };

  /** 브라우저가 파일 드롭을 허용하도록 하고, 파일을 새 탭으로 여는 기본 동작을 막습니다. */
  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  };

  /** 자식 요소를 포함해 파일이 편집 영역을 완전히 벗어났을 때(dragDepth === 0)만 드롭 오버레이를 닫습니다. */
  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    setDragDepth((depth) => Math.max(0, depth - 1));
  };

  /** 드롭된 파일이 브라우저에서 바로 열리지 않게 막고, 오버레이를 닫은 뒤 파일 목록을 onFiles로 넘깁니다. */
  const handleDrop = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    setDragDepth(0);

    const files = Array.from(event.dataTransfer.files);
    if (!disabled && files.length > 0) {
      onFiles(files);
    }
  };

  return {
    isDraggingFiles: dragDepth > 0,
    dropProps: {
      onDragEnter: handleDragEnter,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
  };
}
