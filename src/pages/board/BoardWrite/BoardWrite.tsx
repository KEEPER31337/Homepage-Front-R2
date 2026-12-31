import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';
import { PostInfo, UploadPostSettings } from '@api/dto';
import {
  useAddFilesMutation,
  useDeleteFilesMutation,
  useEditPostMutation,
  useEditPostThumbnailMutation,
  useGetPostFilesQuery,
  useUploadPostMutation,
} from '@api/postApi';
import { COMMON } from '@constants/helperText';
import { useMeQuery } from '@api/meApi';
import useModal from '@hooks/useModal';
import { categoryNameToId } from '@utils/converter';
import OutlinedButton from '@components/Button/OutlinedButton';
import ContentEditor from '@components/Content/Editor/ContentEditor';
import StandardInput from '@components/Input/StandardInput';
import PageTitle from '@components/Typography/PageTitle';
import FileUploader from '@components/Uploader/FileUploader';
import NotFound from '@pages/NotFound/NotFound';
import SettingUploadModal from './Modal/SettingUploadModal';

const POST_TITLE_MAX_LENGTH = 50;

interface BoardWriteFormProps {
  categoryName: string;
  categoryId: number;
  editMode: {
    postId: number;
    post: PostInfo;
    password: string;
  } | null;
}

const BoardWriteForm = ({ categoryName, categoryId, editMode }: BoardWriteFormProps) => {
  const [postSettingInfo, setPostSettingInfo] = useState<UploadPostSettings>(() =>
    editMode
      ? {
          isNotice: editMode.post.isNotice,
          isSecret: editMode.post.isSecret,
          isTemp: editMode.post.isTemp,
          allowComment: editMode.post.allowComment,
        }
      : {
          isNotice: false,
          isSecret: false,
          isTemp: false,
          allowComment: true,
        },
  );
  const [thumbnail, setThumbnail] = useState<Blob | null>(null);
  const [isThumbnailChanged, setIsThumbnailChanged] = useState(false);
  const [filesToAdd, setFilesToAdd] = useState<File[]>([]);
  const [fileIdsToDelete, setFileIdsToDelete] = useState<number[]>([]);
  const settingUploadModal = useModal();

  const [content, setContent] = useState(editMode?.post.content ?? '');
  const [isContentTouched, setIsContentTouched] = useState(false);
  const hasContent = Boolean(content.trim());

  const { data: userInfo } = useMeQuery();
  const navigate = useNavigate();
  const { mutate: uploadPostMutation } = useUploadPostMutation();
  const { mutate: editPost } = useEditPostMutation();
  const { mutate: editPostThumbnail } = useEditPostThumbnailMutation();
  const { mutate: editAddFiles } = useAddFilesMutation();
  const { mutate: editDeleteFiles } = useDeleteFilesMutation();
  const {
    control,
    getValues,
    formState: { isValid },
  } = useForm({ mode: 'onBlur' });

  const { data: filesInfo } = useGetPostFilesQuery(editMode?.postId ?? -1, Boolean(editMode), editMode?.password);
  const existingFiles = (filesInfo ?? []).filter(({ fileId }) => !fileIdsToDelete.includes(fileId));

  const handleEditorChange = (nextContent: string) => {
    setContent(nextContent);
    setIsContentTouched(true);
  };

  const handleUploadButonClick = () => {
    if (editMode) {
      editPost(
        {
          postId: editMode.postId,
          editPostInfo: { title: getValues('postTitle'), content, ...postSettingInfo },
        },
        {
          onSuccess: () => {
            if (isThumbnailChanged) {
              editPostThumbnail({ postId: editMode.postId, thumbnail });
            }

            if (filesToAdd.length > 0) {
              editAddFiles({ postId: editMode.postId, files: filesToAdd });
            }

            if (fileIdsToDelete.length > 0) {
              editDeleteFiles({ postId: editMode.postId, fileIds: fileIdsToDelete });
            }

            navigate(`/board/${categoryName}`);
          },
        },
      );
      return;
    }

    uploadPostMutation(
      {
        request: { categoryId, title: getValues('postTitle'), content, ...postSettingInfo },
        thumbnail,
        files: filesToAdd,
      },
      {
        onSuccess: () => {
          if (postSettingInfo.isTemp) {
            navigate(`/profile/${userInfo?.memberId}/board`);
            return;
          }
          navigate(`/board/${categoryName}`);
        },
      },
    );
  };

  const handleSaveButtonClick = ({ isTemp }: { isTemp: boolean }) => {
    settingUploadModal.open();
    setPostSettingInfo((prev) => ({
      ...prev,
      isTemp,
    }));
  };

  const handleSettingModalClose = () => {
    settingUploadModal.close();
    // 썸네일 상태는 모달이 아니라 이 컴포넌트가 들고 있으므로, 취소 시 모달 미리보기와 함께 되돌립니다.
    setThumbnail(null);
    setIsThumbnailChanged(false);
  };

  return (
    <div>
      <div className="flex">
        <PageTitle>{categoryName}</PageTitle>
        {categoryName === '익명게시판' && (
          <Typography sx={{ marginLeft: 2, lineHeight: 5 }} variant="small" className="text-subOrange">
            *익명 게시판은 글 수정/삭제, 임시저장이 불가합니다.
          </Typography>
        )}
      </div>
      <div className="mb-5 flex w-full items-center">
        <Stack sx={{ flexDirection: { sm: 'row' } }} className="w-full">
          <Typography sx={{ fontWeight: 'semibold' }} className="!mr-2 pt-1">
            제목
          </Typography>
          <Controller
            name="postTitle"
            defaultValue={editMode ? editMode.post.title : ''}
            control={control}
            rules={{
              required: COMMON.error.required,
              maxLength: {
                value: POST_TITLE_MAX_LENGTH,
                message: COMMON.error.maxLength(POST_TITLE_MAX_LENGTH),
              },
            }}
            render={({ field, fieldState: { error } }) => {
              return (
                <StandardInput
                  className="w-full sm:w-[498px]"
                  {...field}
                  error={Boolean(error)}
                  helperText={error?.message}
                  autoFocus
                />
              );
            }}
          />
        </Stack>
      </div>
      <div>
        <ContentEditor value={content} onChange={handleEditorChange} />
        <Typography variant="small" className="text-subRed">
          {isContentTouched && !hasContent && COMMON.error.required}
        </Typography>
      </div>
      <Typography sx={{ fontWeight: 'semibold' }} className="!mb-2 !mt-5">
        파일첨부
      </Typography>
      <div className="mb-5">
        <FileUploader
          existingFiles={existingFiles}
          files={filesToAdd}
          setFiles={setFilesToAdd}
          setFileIdsToDelete={setFileIdsToDelete}
        />
      </div>
      <div className="flex justify-end space-x-2">
        {!editMode && !(categoryName === '익명게시판') && (
          <OutlinedButton onClick={() => handleSaveButtonClick({ isTemp: true })} disabled={!isValid}>
            임시저장
          </OutlinedButton>
        )}
        <OutlinedButton onClick={() => handleSaveButtonClick({ isTemp: false })} disabled={!isValid || !hasContent}>
          {editMode ? '수정하기' : '작성완료'}
        </OutlinedButton>
      </div>
      {settingUploadModal.isMounted && (
        <SettingUploadModal
          key={settingUploadModal.key}
          editMode={editMode}
          open={settingUploadModal.isOpen}
          onClose={handleSettingModalClose}
          onUploadButonClick={handleUploadButonClick}
          postSettingInfo={postSettingInfo}
          setPostSettingInfo={setPostSettingInfo}
          setThumbnail={setThumbnail}
          setIsThumbnailChanged={setIsThumbnailChanged}
        />
      )}
    </div>
  );
};

const BoardWrite = () => {
  const { categoryName } = useParams();
  const { state: editMode }: { state: BoardWriteFormProps['editMode'] } = useLocation();

  const categoryId = categoryName ? categoryNameToId(categoryName) : null;
  if (!categoryName || !categoryId) return <NotFound from="Board" />;

  return (
    <BoardWriteForm
      key={`${categoryId}:${editMode?.postId ?? 'new'}`}
      categoryName={categoryName}
      categoryId={categoryId}
      editMode={editMode}
    />
  );
};

export default BoardWrite;
