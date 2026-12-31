import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CircularProgress, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material';
import { KEEPER_COLOR } from '@constants/keeperTheme';
import BaseMarkdownRender from '../BaseMarkdownRender';
import FormatToolbar from './FormatToolbar';
import { useEditor } from './useEditor';
import { useFileDrop } from './useFileDrop';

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
  const previewRef = useRef<HTMLDivElement | null>(null);
  const { textareaRef, textareaProps, format, insertImages, isUploading } = useEditor(value, onChange);
  const { isDraggingFiles, dropProps } = useFileDrop(insertImages, isUploading);

  const hasContent = value.length > 0;

  useEffect(() => {
    if (!hasContent) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasContent]);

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
          <FormatToolbar onFormat={format} onImageSelect={insertImages} disabled={isUploading} />
          <div className="relative flex min-h-0 flex-1 flex-col" {...dropProps}>
            <textarea
              ref={textareaRef}
              {...textareaProps}
              className="min-h-0 w-full flex-1 resize-none border-0 bg-mainBlack px-5 py-4 font-mono text-sm leading-[1.7] text-zinc-100 outline-none [tab-size:2] placeholder:text-zinc-500"
              spellCheck={false}
              aria-label="마크다운 본문 입력"
              placeholder={placeholder}
              onScroll={
                isMobile
                  ? undefined
                  : (event) => {
                      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
                      syncPreviewScroll(scrollTop, scrollHeight, clientHeight);
                    }
              }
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
          <div ref={previewRef} className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain bg-middleBlack">
            <BaseMarkdownRender source={value} className="content-markdown--preview px-5 pb-10 pt-4" />
          </div>
        </section>
      </div>

      {isMobile && (
        <Tabs
          value={mobileTab}
          onChange={handleMobileTabChange}
          variant="fullWidth"
          aria-label="편집기 보기 전환"
          slotProps={{
            indicator: {
              sx: {
                top: 0,
                bottom: 'auto',
                height: 2,
              },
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
