import React from 'react';
import { useParams } from 'react-router-dom';
import { getWikiErrorStatus, useGetWikiDocQuery, useGetWikiRevisionListQuery } from '@api/wikiApi';
import usePagination from '@hooks/usePagination';
import NotFound from '@pages/NotFound/NotFound';
import WikiDocFrame from '@pages/wiki/shared/WikiDocFrame/WikiDocFrame';
import WikiRevisionListSection from './Section/WikiRevisionListSection';

const REVISION_PAGE_SIZE = 20;

const WikiHistory = () => {
  const docId = Number(useParams().docId);
  const { page } = usePagination();
  const { data: revisions, error, isError } = useGetWikiRevisionListQuery({ docId, page, size: REVISION_PAGE_SIZE });

  const { data: doc, error: docError } = useGetWikiDocQuery({ docId });

  if (getWikiErrorStatus(error) === 404) {
    return <NotFound from="Wiki" />;
  }

  // 현재 문서가 숨겨져 있어도 이전 리비전의 기록은 열람할 수 있습니다.
  const view =
    getWikiErrorStatus(docError) === 403 ? { docId, title: '숨겨진 문서' } : (doc ?? { docId, title: '문서 기록' });

  return (
    <WikiDocFrame mode="history" view={view}>
      <WikiRevisionListSection docId={docId} revisions={revisions} isError={isError} />
    </WikiDocFrame>
  );
};

export default WikiHistory;
