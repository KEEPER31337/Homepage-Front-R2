import React, { useRef, type ChangeEvent, type ReactNode } from 'react';
import type { Format, HeadingLevel } from './formatting';

interface IconButtonItem {
  id: string;
  label: string;
  path: string;
  format: Format;
}

const HEADING_LEVELS: HeadingLevel[] = [1, 2, 3, 4];

const INLINE_BUTTONS: IconButtonItem[] = [
  {
    id: 'bold',
    format: 'bold',
    label: '굵게',
    path: 'M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z',
  },
  {
    id: 'italic',
    format: 'italic',
    label: '기울임',
    path: 'M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z',
  },
  {
    id: 'strike',
    format: 'strike',
    label: '취소선',
    path: 'M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z',
  },
];

const BLOCK_BUTTONS: IconButtonItem[] = [
  {
    id: 'blockquote',
    format: 'blockquote',
    label: '인용',
    path: 'M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z',
  },
  {
    id: 'link',
    format: 'link',
    label: '링크',
    path: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  },
];

const CODE_BLOCK_BUTTON: IconButtonItem = {
  id: 'code-block',
  format: 'code-block',
  label: '코드 블록',
  path: 'M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
};

interface ToolbarButtonProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}

const ToolbarButton = ({ label, disabled, onClick, children }: ToolbarButtonProps) => (
  <button
    type="button"
    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-lg text-zinc-400 transition-colors hover:bg-subBlack hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-pointBlue disabled:pointer-events-none disabled:opacity-40"
    aria-label={label}
    title={label}
    disabled={disabled}
    // 클릭 시 textarea의 포커스와 선택 영역 유지
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
  >
    {children}
  </button>
);

const IMAGE_ICON_PATH =
  'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z';

export interface FormatToolbarProps {
  onFormat: (format: Format) => void;
  onImageSelect?: (files: File[]) => void;
  disabled?: boolean;
}

const FormatToolbar = ({ onFormat, onImageSelect, disabled = false }: FormatToolbarProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    // 같은 파일을 연속 선택해도 change 이벤트가 발생하도록 초기화
    event.target.value = '';
    if (files.length > 0) {
      onImageSelect?.(files);
    }
  };

  const renderIconButton = ({ id, format, label, path }: IconButtonItem) => (
    <ToolbarButton key={id} label={label} disabled={disabled} onClick={() => onFormat(format)}>
      <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    </ToolbarButton>
  );

  return (
    <div
      className="flex min-h-[45px] shrink-0 flex-wrap items-center gap-0.5 border-b border-[#34343d] bg-middleBlack px-3 py-1.5"
      role="toolbar"
      aria-label="서식 도구"
    >
      {HEADING_LEVELS.map((level) => (
        <ToolbarButton
          key={level}
          label={`제목 ${level}`}
          disabled={disabled}
          onClick={() => onFormat(`heading${level}`)}
        >
          <span className="text-sm font-bold leading-none" aria-hidden="true">
            H<span className="ml-px text-[10px]">{level}</span>
          </span>
        </ToolbarButton>
      ))}

      <span className="mx-1.5 h-5 w-px bg-[#34343d]" aria-hidden="true" />
      {INLINE_BUTTONS.map(renderIconButton)}

      <span className="mx-1.5 h-5 w-px bg-[#34343d]" aria-hidden="true" />
      {BLOCK_BUTTONS.map(renderIconButton)}

      {onImageSelect && (
        <>
          <ToolbarButton label="이미지 업로드" disabled={disabled} onClick={() => fileInputRef.current?.click()}>
            <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
              <path d={IMAGE_ICON_PATH} />
            </svg>
          </ToolbarButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
          />
        </>
      )}

      {renderIconButton(CODE_BLOCK_BUTTON)}
    </div>
  );
};

export default FormatToolbar;
