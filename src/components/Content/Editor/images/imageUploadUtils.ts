export interface UploadedImage {
  url: string;
  alt?: string;
}

export type ImageUploader = (file: File) => Promise<UploadedImage>;

export interface TextRange {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

export function extractPastedImages(clipboardData: DataTransfer): File[] {
  const fromItems = Array.from(clipboardData.items)
    .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
    .map((item) => item.getAsFile())
    .filter((file): file is File => file !== null);

  if (fromItems.length > 0) return fromItems;

  return Array.from(clipboardData.files).filter(isImageFile);
}

export function partitionImageFiles(files: Iterable<File>): { images: File[]; unsupported: File[] } {
  const images: File[] = [];
  const unsupported: File[] = [];

  for (const file of files) {
    if (isImageFile(file)) images.push(file);
    else unsupported.push(file);
  }

  return { images, unsupported };
}

export function formatMarkdownImage(url: string, alt?: string): string {
  const safeAlt =
    (alt || 'image')
      .replace(/([[\]\\])/g, '\\$1')
      .replace(/[\r\n]+/g, ' ')
      .trim() || 'image';
  const safeUrl = /[\s()]/.test(url) ? `<${url}>` : url;
  return `![${safeAlt}](${safeUrl})`;
}

export function insertBlockAtSelection({ value, selectionStart, selectionEnd }: TextRange, block: string) {
  const prefix = selectionStart > 0 && value[selectionStart - 1] !== '\n' ? '\n' : '';
  const suffix = selectionEnd < value.length && value[selectionEnd] !== '\n' ? '\n' : '';
  const inserted = `${prefix}${block}${suffix}`;
  const nextValue = value.slice(0, selectionStart) + inserted + value.slice(selectionEnd);
  const caret = selectionStart + prefix.length + block.length;

  return {
    value: nextValue,
    selectionStart: caret,
    selectionEnd: caret,
  };
}
