import { useRef, useState } from 'react';
import { getServerImgUrl } from '@utils/converter';

interface ThumbnailPreviewProps {
  thumbnailPath?: string | null;
  setThumbnail: (file: Blob | null) => void;
  setIsThumbnailChanged?: (changed: boolean) => void;
}

const useThumbnailPreview = ({ thumbnailPath, setThumbnail, setIsThumbnailChanged }: ThumbnailPreviewProps) => {
  const [preview, setPreview] = useState<string | null>();
  const readerRef = useRef<FileReader | null>(null);

  const getThumbnailSrc = () => {
    if (preview !== undefined) return preview;
    if (thumbnailPath) return getServerImgUrl(thumbnailPath);

    return null;
  };

  const onDrop = ([file]: File[]) => {
    if (!file) return;

    readerRef.current?.abort();
    const reader = new FileReader();
    readerRef.current = reader;
    setThumbnail(file);
    setIsThumbnailChanged?.(true);
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') setPreview(reader.result);
    });
    reader.readAsDataURL(file);
  };

  const handleToDefaultImageClick = () => {
    readerRef.current?.abort();
    setPreview(null);
    setThumbnail(null);
    setIsThumbnailChanged?.(true);
  };

  return { thumbnailSrc: getThumbnailSrc(), onDrop, handleToDefaultImageClick };
};

export default useThumbnailPreview;
