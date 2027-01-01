import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import LinearProgress from '@mui/material/LinearProgress';
import { AxiosError } from 'axios';
import { PostInfo } from '@api/dto';
import {
  POST_SERVICE_CODE,
  getPostServiceCode,
  useGetEachPostQuery,
  useGetExamPostFilesAccessQuery,
  useGrantExamPostFilesAccessMutation,
} from '@api/postApi';
import NotFound from '@pages/NotFound/NotFound';
import SecretPostModal from './Modal/SecretPostModal';
import WarningDeductPointModal from './Modal/WarningDeductPointModal';
import AdjacentPostNavSection from './Section/AdjacentPostNavSection';
import BannerSection from './Section/BannerSection';
import CommentSection from './Section/CommentSection';
import PostSection from './Section/PostSection';

interface BoardViewContentProps {
  postId: number;
  postInfo: PostInfo;
  isPlaceholderData: boolean;
}

const BoardViewContent = ({ postId, postInfo, isPlaceholderData }: BoardViewContentProps) => {
  const navigate = useNavigate();
  const isExamPost = postInfo.categoryName === '시험게시판';
  const isExamRegularPost = isExamPost && !postInfo.isNotice && postInfo.fileCount > 0;
  const examPostFilesAccessQuery = useGetExamPostFilesAccessQuery(postId, isExamRegularPost);
  const {
    mutate: grantExamPostFilesAccess,
    isPending: isGrantExamPostFilesAccessLoading,
    isSuccess: isExamPostFilesAccessGranted,
  } = useGrantExamPostFilesAccessMutation();

  // 열람 직후에는 권한 쿼리의 refetch가 끝나지 않았으므로 mutation 결과도 함께 확인
  const hasExamFilesAccess = examPostFilesAccessQuery.data === true || isExamPostFilesAccessGranted;
  const examPostFilesAccessError = examPostFilesAccessQuery.error as AxiosError | null;
  const warningDeductPointModalOpen = !hasExamFilesAccess && examPostFilesAccessError?.response?.status === 403;

  return (
    <div className="-mt-16 space-y-8 sm:space-y-12" aria-busy={isPlaceholderData} inert={isPlaceholderData}>
      <div className="space-y-2">
        <BannerSection postId={postId} post={postInfo} />
        <div className="relative">
          {isPlaceholderData && (
            <LinearProgress
              aria-label="게시글 불러오는 중"
              sx={{ position: 'absolute', inset: '0 0 auto', height: 2, opacity: 0.6, zIndex: 1 }}
            />
          )}
          <PostSection postId={postId} post={postInfo} canOpenFiles={!isExamRegularPost || hasExamFilesAccess} />
        </div>
      </div>
      <AdjacentPostNavSection previousPost={postInfo.previousPost} nextPost={postInfo.nextPost} />
      <CommentSection categoryName={postInfo.categoryName} postId={postId} allowComment={postInfo.allowComment} />
      {isExamRegularPost && (
        <WarningDeductPointModal
          open={warningDeductPointModalOpen}
          onClose={() => navigate(`/board/${postInfo.categoryName}`)}
          onActionButonClick={() => {
            if (isPlaceholderData || isGrantExamPostFilesAccessLoading) return;

            grantExamPostFilesAccess(postId);
          }}
        />
      )}
    </div>
  );
};

const BoardView = () => {
  const postId = Number(useParams().postId);
  const [credentials, setCredentials] = useState<{ postId: number; password: string }>();
  const password = credentials?.postId === postId ? credentials.password : undefined;
  if (credentials && credentials.postId !== postId) setCredentials(undefined);

  const { data, error, isPlaceholderData } = useGetEachPostQuery(postId, password);
  const postServiceCode = getPostServiceCode(error);
  const isSecretPost =
    postServiceCode === POST_SERVICE_CODE.passwordRequired || postServiceCode === POST_SERVICE_CODE.passwordMismatch;

  if ((error as AxiosError | null)?.response?.status === 404) {
    return <NotFound from="Post" />;
  }

  // 비밀번호 검증 중에는 error가 비워지므로, 글을 불러오기 전까지 모달을 유지
  if (isSecretPost || (password !== undefined && !data)) {
    return <SecretPostModal key={postId} open setPassword={(value) => setCredentials({ postId, password: value })} />;
  }

  if (!data) return null;

  return (
    <BoardViewContent
      key={data.postId}
      postId={data.postId}
      postInfo={data.post}
      isPlaceholderData={isPlaceholderData}
    />
  );
};

export default BoardView;
