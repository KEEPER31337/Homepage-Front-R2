import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LinearProgress, Typography } from '@mui/material';
import { getWikiErrorStatus, useGetWikiViewQuery } from '@api/wikiApi';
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

const WikiView = () => {
  const { docId, revisionNo } = useParams();
  const {
    data: view,
    error,
    isPlaceholderData,
  } = useGetWikiViewQuery({
    docId: Number(docId),
    revisionNo: revisionNo === undefined ? undefined : Number(revisionNo),
  });
  const errorStatus = getWikiErrorStatus(error);

  if (errorStatus === 404) {
    return <NotFound from="Wiki" />;
  }

  if (errorStatus === 403) {
    return <WikiHidden target={revisionNo ? '리비전' : '문서'} docId={Number(docId)} />;
  }

  if (!view) {
    return error ? <WikiViewErrorSection /> : null;
  }

  return (
    <div className="relative">
      {isPlaceholderData && (
        <LinearProgress
          aria-label="위키 문서 불러오는 중"
          sx={{ position: 'absolute', inset: '0 0 auto', height: 2, opacity: 0.6, zIndex: 1 }}
        />
      )}
      {'tags' in view ? <WikiDocFrame mode="document" view={view} /> : <WikiDocFrame mode="revision" view={view} />}
    </div>
  );
};

export default WikiView;
