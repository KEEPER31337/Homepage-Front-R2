import React, { useRef, useState, type DragEvent } from 'react';
import { flushSync } from 'react-dom';
import { CircularProgress, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material';
import { KEEPER_COLOR } from '@constants/keeperTheme';
import FormatToolbar from './FormatToolbar';
import EditorPreview from './EditorPreview';
import EditorTextarea from './EditorTextarea';
import { applyFormat, type Format } from './formatting';
import { useEditorHistory } from './history/useEditorHistory';
import { useEditorImageHandle } from './images/useEditorImageHandle';
import { readEditorState } from './readEditorState';

export interface ContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  minHeight?: string;
  placeholder?: string;
  className?: string;
}

type MobileTab = 'edit' | 'preview';

const DEFAULT_DESKTOP_HEIGHT = 'clamp(520px, 65vh, 680px)';
const DEFAULT_MOBILE_HEIGHT = 'clamp(420px, 60vh, 560px)';

/** 편집기 내부 텍스트 드래그를 제외하고 외부 파일 드래그에만 반응하도록 확인 조건 */
const hasFilesInDrag = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');

const ContentEditor = ({
  value,
  onChange,
  height,
  minHeight = '360px',
  placeholder = '내용을 입력해주세요.',
  className = '',
}: ContentEditorProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const dragDepthRef = useRef(0);

  const { commitEdit } = useEditorHistory({ textareaRef, onChange });

  /**
   * 이미지 업로드는 아래 3가지 이벤트가 모두 handleImages(files)로 합류함.
   * 1. 툴바 파일 선택: FormatToolbar의 onImageSelect에서 선택한 File 배열을 전달
   * 2. 클립보드 붙여넣기: EditorTextarea의 onPaste에서 클립보드에 이미지가 있을 때만 기본 붙여넣기를 막고 전달
   * 3. 드래그 앤 드롭: 편집 영역의 handleDrop에서 드롭된 File 배열을 전달
   *
   * 업로드 중(isUploading)에는 툴바와 textarea를 비활성화하고 로딩 오버레이로 덮음.
   */
  const { isUploading, handleImages } = useEditorImageHandle({ textareaRef, commitEdit });

  const handleFormat = (format: Format) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    commitEdit(applyFormat(readEditorState(textarea), format));
    textarea.focus({ preventScroll: true });
  };

  /**
   * 파일이 편집 영역 위로 들어오면 드롭 오버레이를 띄웁니다.
   * 자식 요소 경계를 지날 때마다 dragenter/dragleave가 쌍으로 발생하므로 진입 깊이를 누적합니다.
   */
  const handleDragEnter = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    if (isUploading) return;
    dragDepthRef.current += 1;
    setIsDraggingFiles(true);
  };

  /** 브라우저가 파일 드롭을 허용하도록 하고, 파일을 새 탭으로 여는 기본 동작을 막습니다. */
  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = isUploading ? 'none' : 'copy';
  };

  /** 자식 요소를 포함해 파일이 편집 영역을 완전히 벗어났을 때(dragDepthRef === 0)만 드롭 오버레이를 닫습니다. */
  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingFiles(false);
    }
  };

  /** 드롭된 파일이 브라우저에서 바로 열리지 않게 막고, 오버레이를 닫은 뒤 파일 목록을 handleImages로 넘깁니다. */
  const handleDrop = (event: DragEvent<HTMLElement>) => {
    if (!hasFilesInDrag(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingFiles(false);

    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) {
      handleImages(files);
    }
  };

  const syncPreviewScroll = (scrollTop: number, scrollHeight: number, clientHeight: number) => {
    const preview = previewRef.current;
    if (!preview) return;
    const editorMax = scrollHeight - clientHeight;
    const previewMax = preview.scrollHeight - preview.clientHeight;
    if (previewMax <= 0) return;
    const ratio = editorMax > 0 ? scrollTop / editorMax : 0;
    preview.scrollTop = ratio * previewMax;
  };

  const handleMobileTabChange = (_event: React.SyntheticEvent, nextTab: MobileTab) => {
    const textarea = textareaRef.current;

    if (nextTab == 'edit' || !textarea) {
      // 단반향이므로 preview -> editor로 올 때 syncEditorScroll는 따로 수행하지 않음.
      setMobileTab(nextTab);
      return;
    }

    // 탭을 바꾸면 편집 영역이 숨겨지므로 전환 전에 스크롤 값을 먼저 읽은 후에 flushSync 후 preview 맞춤
    const { scrollTop, scrollHeight, clientHeight } = textarea;
    flushSync(() => setMobileTab('preview'));
    syncPreviewScroll(scrollTop, scrollHeight, clientHeight);
  };

  const resolvedHeight = height ?? (isMobile ? DEFAULT_MOBILE_HEIGHT : DEFAULT_DESKTOP_HEIGHT);
  const showEditorPane = !isMobile || mobileTab === 'edit';
  const showPreviewPane = !isMobile || mobileTab === 'preview';

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md border border-[#34343d] bg-middleBlack ${className}`}
      style={{ height: resolvedHeight, minHeight }}
    >
      <div className={isMobile ? 'flex min-h-0 flex-1 flex-col' : 'grid min-h-0 flex-1 grid-cols-2'}>
        <section
          className={`min-h-0 min-w-0 flex-1 flex-col ${
            isMobile ? '' : 'border-r border-[#34343d]'
          } ${showEditorPane ? 'flex' : 'hidden'}`}
          aria-label="마크다운 편집기"
        >
          <FormatToolbar onFormat={handleFormat} onImageSelect={handleImages} disabled={isUploading} />
          <div
            className="relative flex min-h-0 flex-1 flex-col"
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <EditorTextarea
              value={value}
              placeholder={placeholder}
              disabled={isUploading}
              textareaRef={textareaRef}
              onChange={onChange}
              onCommitEdit={commitEdit}
              onPasteImages={handleImages}
              onScroll={isMobile ? undefined : syncPreviewScroll}
            />
            {isDraggingFiles && (
              <div
                className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-md border-2 border-dashed border-pointBlue bg-mainBlack/85 text-sm font-medium text-pointBlue"
                aria-hidden="true"
              >
                이미지를 놓아 업로드
              </div>
            )}
            {isUploading && (
              <output className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-mainBlack/85 text-sm font-medium text-pointBlue">
                <CircularProgress size={32} aria-hidden="true" />
                이미지 업로드 중...
              </output>
            )}
          </div>
        </section>

        <section
          className={`min-h-0 min-w-0 flex-1 flex-col ${showPreviewPane ? 'flex' : 'hidden'}`}
          aria-label="마크다운 미리보기"
        >
          {!isMobile && (
            <div className="flex h-[45px] shrink-0 items-center border-b border-[#34343d] bg-middleBlack px-5 text-xs font-medium text-zinc-400">
              미리보기
            </div>
          )}
          <EditorPreview source={value} scrollContainerRef={previewRef} />
        </section>
      </div>

      {isMobile && (
        <Tabs
          value={mobileTab}
          onChange={handleMobileTabChange}
          variant="fullWidth"
          aria-label="편집기 보기 전환"
          TabIndicatorProps={{
            sx: {
              top: 0,
              bottom: 'auto',
              height: 2,
            },
          }}
          sx={{
            minHeight: 42,
            flexShrink: 0,
            borderTop: '1px solid #34343d',
            backgroundColor: KEEPER_COLOR.middleBlack,
            '& .MuiTab-root': {
              minHeight: 42,
              py: 1,
              fontSize: '0.875rem',
              fontWeight: 500,
              color: '#a1a1aa',
            },
            '& .Mui-selected': {
              color: KEEPER_COLOR.pointBlue,
              fontWeight: 600,
            },
          }}
        >
          <Tab value="edit" label="작성" />
          <Tab value="preview" label="미리보기" />
        </Tabs>
      )}
    </div>
  );
};

export default ContentEditor;
