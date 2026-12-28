import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Typography } from '@mui/material';
import { getWikiErrorStatus, useGetWikiDocQuery, useGetWikiRevisionQuery } from '@api/wikiApi';
import NotFound from '@pages/NotFound/NotFound';
import WikiDocFrame from '@pages/wiki/shared/WikiDocFrame/WikiDocFrame';
import WikiHidden from '@pages/wiki/shared/WikiHidden';
import OutlinedButton from '@components/Button/OutlinedButton';

const WikiViewErrorSection = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <Typography className="text-subGray">문서를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.</Typography>
      <OutlinedButton onClick={() => navigate('/wiki/list')}>위키 목록</OutlinedButton>
    </div>
  );
};

const WikiDocView = ({ docId }: { docId: number }) => {
  const { data: doc, error } = useGetWikiDocQuery({ docId });
  const errorStatus = getWikiErrorStatus(error);

  if (errorStatus === 404) {
    return <NotFound from="Wiki" />;
  }

  if (errorStatus === 403) {
    return <WikiHidden target="문서" docId={docId} />;
  }

  if (!doc) {
    return error ? <WikiViewErrorSection /> : null;
  }

  return <WikiDocFrame mode="document" view={doc} />;
};

const WikiRevisionView = ({ docId, revisionNo }: { docId: number; revisionNo: number }) => {
  const { data: revision, error } = useGetWikiRevisionQuery({ docId, revisionNo });
  const errorStatus = getWikiErrorStatus(error);

  if (errorStatus === 404) {
    return <NotFound from="Wiki" />;
  }

  if (errorStatus === 403) {
    return <WikiHidden target="리비전" docId={docId} />;
  }

  if (!revision) {
    return error ? <WikiViewErrorSection /> : null;
  }

  return <WikiDocFrame mode="revision" view={revision} />;
};

const WikiView = () => {
  const { docId, revisionNo } = useParams();

  if (!revisionNo) return <WikiDocView docId={Number(docId)} />;

  return <WikiRevisionView docId={Number(docId)} revisionNo={Number(revisionNo)} />;
};

export default WikiView;
