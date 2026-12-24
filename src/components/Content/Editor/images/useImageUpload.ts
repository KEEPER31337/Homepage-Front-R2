import { useUploadPostImageMutation } from '@api/postApi';
import type { ImageUploader } from './imageUploadUtils';
import { getServerImgUrl } from '@utils/converter';

export const useImageUpload = (): ImageUploader => {
  const { mutateAsync: uploadPostImage } = useUploadPostImageMutation();

  return async (file: File) => {
    const { fileName, filePath } = await uploadPostImage({ file });
    return {
      url: getServerImgUrl(filePath),
      alt: fileName,
    };
  };
};
