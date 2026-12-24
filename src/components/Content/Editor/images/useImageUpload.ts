import { useUploadPostImageMutation } from '@api/postApi';
import { getServerImgUrl } from '@utils/converter';
import { toast } from 'react-hot-toast';
import { FILE, MAX_FILE_SIZE } from '@constants/apiResponseMessage';
import { formatMarkdownImage, partitionImageFiles } from './imageUploadUtils';

export function useImageUpload() {
  const { mutateAsync: upload } = useUploadPostImageMutation();

  return (files: File[]) => {
    const { images, unsupported } = partitionImageFiles(files);
    if (unsupported.length > 0) {
      toast.error(FILE.error.disallowedFileExtension, { style: { maxWidth: 1500 } });
    }

    const validFiles = images.filter((file) => file.size <= MAX_FILE_SIZE);
    if (validFiles.length < images.length) {
      toast.error(FILE.error.exceedFileSize, { style: { maxWidth: 1500 } });
    }

    if (validFiles.length === 0) return null;

    return Promise.allSettled(
      validFiles.map(async (file) => {
        const { filePath, fileName } = await upload({ file });
        return formatMarkdownImage(getServerImgUrl(filePath), fileName ?? file.name);
      }),
    ).then((results) => {
      const blocks = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
      if (blocks.length < results.length) toast.error(FILE.error.uploadFail);
      return blocks.join('\n') || null;
    });
  };
}
