import React from 'react';
import { Link } from 'react-router-dom';
import { useGetWikiDocListQuery } from '@api/wikiApi';
import WikiUpdatedAt from '@pages/wiki/shared/WikiUpdatedAt';
import ContentViewer from '@components/Content/Viewer/ContentViewer';

const RECENT_DOC_COUNT = 10;

const WIKI_HOME_INTRO_MARKDOWN = `# KEEPER 위키 대문

KEEPER 위키에 오신 것을 환영합니다.
기존 문서를 편집하거나, 상단에 문서 작성을 통해서 새로운 문서를 생성할 수 있습니다.

### 이용 안내
- 문서 형식은 마크다운 문법을 사용합니다.
- 학과, 과목, 교수님, 키퍼, 활동 회원 등 다양한 정보를 작성해주세요.
- 작성 후 삭제가 불가능합니다. 따라서 숨김(삭제) 필요 시 전산관리자에게 문의해주세요.
- 타인을 과도하게 비방하지 말아주세요.
`;

const WikiRecentDocSection = () => {
  const { data: docs, isError } = useGetWikiDocListQuery({ sort: 'latest', size: RECENT_DOC_COUNT });

  const renderContent = () => {
    if (!docs) {
      return isError ? <p className="text-[13px] text-white/70">최근 수정된 문서를 불러오지 못했습니다.</p> : null;
    }

    if (docs.content.length === 0) {
      return <p className="text-[13px] text-white/70">아직 작성된 문서가 없습니다.</p>;
    }

    return (
      <>
        <ul className="list-disc text-[13px] leading-relaxed marker:text-subGray sm:columns-2 sm:gap-x-10">
          {docs.content.map(({ docId, title, updatedAt }) => (
            <li key={docId} className="ml-6 break-inside-avoid py-1">
              <Link to={`/wiki/view/${docId}`} className="break-words text-pointBlue hover:underline">
                {title}
              </Link>
              <WikiUpdatedAt updatedAt={updatedAt} />
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end">
          <Link to="/wiki/archive" className="text-[13px] text-white hover:text-pointBlue hover:underline">
            전체 보기 &rsaquo;
          </Link>
        </div>
      </>
    );
  };

  return (
    <section className="my-6">
      <h2 className="mb-[13px] border-b border-white pb-[7px] text-[22px] font-bold leading-[23px] text-white">
        최근 수정된 문서
      </h2>
      {renderContent()}
    </section>
  );
};

const WikiHome = () => {
  return (
    <div className="bg-middleBlack px-6 pb-8 pt-3 sm:px-14 sm:py-10">
      <ContentViewer content={WIKI_HOME_INTRO_MARKDOWN} />
      <WikiRecentDocSection />
    </div>
  );
};

export default WikiHome;
