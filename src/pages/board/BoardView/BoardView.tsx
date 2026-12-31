import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AxiosError } from 'axios';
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

const BoardViewContent = ({ postId }: { postId: number }) => {
  const [password, setPassword] = useState<string>();
  const navigate = useNavigate();

  const { data: postInfo, error, isPending } = useGetEachPostQuery(postId, password);
  const postServiceCode = getPostServiceCode(error);
  const isSecretPost =
    postServiceCode === POST_SERVICE_CODE.passwordRequired || postServiceCode === POST_SERVICE_CODE.passwordMismatch;
  const isExamPost = postInfo?.categoryName === '시험게시판';
  const isExamRegularPost = Boolean(isExamPost && postInfo && !postInfo.isNotice && postInfo.fileCount > 0);
  const examPostFilesAccessQuery = useGetExamPostFilesAccessQuery(postId, isExamRegularPost);
  const {
    mutate: grantExamPostFilesAccess,
    isPending: isGrantExamPostFilesAccessLoading,
    isSuccess: isExamPostFilesAccessGranted,
  } = useGrantExamPostFilesAccessMutation();

  // 비밀번호 검증 중에는 error가 비워지므로, 글을 불러오기 전까지 모달을 유지
  const secretPostModalOpen = isSecretPost || (password !== undefined && !postInfo);

  // 열람 직후에는 권한 쿼리의 refetch가 끝나지 않았으므로 mutation 결과도 함께 확인
  const hasExamFilesAccess = examPostFilesAccessQuery.data === true || isExamPostFilesAccessGranted;
  const examPostFilesAccessError = examPostFilesAccessQuery.error as AxiosError | null;
  const warningDeductPointModalOpen = !hasExamFilesAccess && examPostFilesAccessError?.response?.status === 403;

  if (error) {
    if ((error as AxiosError)?.response?.status === 404) {
      return <NotFound from="Post" />;
    }
  }

  if (isPending || isSecretPost) {
    return (
      <div className="-mt-16">
        <div className="space-y-2" aria-hidden>
          <div className="bg-mainBlack px-6 py-2">
            <div className="mt-10 h-32" />
          </div>
          <div className="min-h-[500px] bg-middleBlack px-6 pb-8 pt-3 sm:px-14 sm:py-10">
            <div className="min-h-[380px]" />
            <div className="mt-8 h-8" />
          </div>
        </div>
        <SecretPostModal setPassword={setPassword} open={secretPostModalOpen} />
      </div>
    );
  }

  return (
    <div className="-mt-16 space-y-8 sm:space-y-12">
      {postInfo && (
        <>
          <div className="space-y-2">
            <BannerSection postId={postId} post={postInfo} password={password} />
            <PostSection postId={postId} post={postInfo} canOpenFiles={!isExamRegularPost || hasExamFilesAccess} />
          </div>
          <AdjacentPostNavSection previousPost={postInfo.previousPost} nextPost={postInfo.nextPost} />
          <CommentSection categoryName={postInfo.categoryName} postId={postId} allowComment={postInfo.allowComment} />
          {isExamRegularPost && (
            <WarningDeductPointModal
              open={warningDeductPointModalOpen}
              onClose={() => navigate(`/board/${postInfo.categoryName}`)}
              onActionButonClick={() => {
                if (isGrantExamPostFilesAccessLoading) return;

                grantExamPostFilesAccess(postId);
              }}
            />
          )}
        </>
      )}
      <SecretPostModal setPassword={setPassword} open={secretPostModalOpen} />
    </div>
  );
};

const BoardView = () => {
  const { postId } = useParams();

  return <BoardViewContent key={postId} postId={Number(postId)} />;
};

export default BoardView;
