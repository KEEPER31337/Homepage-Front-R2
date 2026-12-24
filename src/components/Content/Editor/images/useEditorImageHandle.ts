import { useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { toast } from 'react-hot-toast';
import { FILE, MAX_FILE_SIZE } from '@constants/apiResponseMessage';
import type { EditorState } from '../formatting';
import { readEditorState } from '../readEditorState';
import { formatMarkdownImage, insertBlockAtSelection, partitionImageFiles } from './imageUploadUtils';
import { useImageUpload } from './useImageUpload';

interface UseEditorImageHandleOptions {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  commitEdit: (next: EditorState) => void;
}

export function useEditorImageHandle({ textareaRef, commitEdit }: UseEditorImageHandleOptions) {
  const uploadImage = useImageUpload();
  const [isUploading, setIsUploading] = useState(false);

  /** 업로드하는 동안 isUploading으로 편집을 막고, 모두 끝나면 성공한 이미지를 캐럿 위치에 한 번에 삽입합니다. */
  const handleImages = async (files: File[]) => {
    if (isUploading) return;

    const { images, unsupported } = partitionImageFiles(files);
    if (unsupported.length > 0) {
      toast.error(FILE.error.disallowedFileExtension, { style: { maxWidth: 1500 } });
    }

    const validFiles = images.filter((file) => file.size <= MAX_FILE_SIZE);
    if (validFiles.length < images.length) {
      toast.error(FILE.error.exceedFileSize, { style: { maxWidth: 1500 } });
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);
    const results = await Promise.allSettled(
      validFiles.map(async (file) => {
        const { url, alt } = await uploadImage(file);
        return formatMarkdownImage(url, alt ?? file.name);
      }),
    );
    // disabled 상태의 textarea에는 포커스를 줄 수 없으므로 삽입 전에 먼저 해제
    flushSync(() => setIsUploading(false));

    // 업로드 중에 에디터를 벗어난 경우
    const textarea = textareaRef.current;
    if (!textarea) return;

    const markdownImages = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
    if (markdownImages.length > 0) {
      commitEdit(insertBlockAtSelection(readEditorState(textarea), markdownImages.join('\n')));
    }
    if (markdownImages.length < results.length) {
      toast.error(FILE.error.uploadFail);
    }

    // 업로드 중에 제목 등 다른 입력으로 옮겨 갔다면 포커스를 뺏지 않음
    const { activeElement } = document;
    if (!activeElement || activeElement === document.body) {
      textarea.focus({ preventScroll: true });
    }
  };

  return { isUploading, handleImages };
}
