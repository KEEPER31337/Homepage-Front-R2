import React from 'react';
import ContentViewer from '@components/Content/Viewer/ContentViewer';
import WikiRecentDocSection from './Section/WikiRecentDocSection';

const WIKI_HOME_INTRO_MARKDOWN = `# KEEPER 위키 대문

KEEPER 위키에 오신 것을 환영합니다.
기존 문서를 편집하거나, 상단에 문서 작성을 통해서 새로운 문서를 생성할 수 있습니다.

### 이용 안내
- 문서 형식은 마크다운 문법을 사용합니다.
- 학과, 과목, 교수님, 키퍼, 활동 회원 등 다양한 정보를 작성해주세요.
- 작성 후 삭제가 불가능합니다. 따라서 숨김(삭제) 필요 시 전산관리자에게 문의해주세요.
- 타인을 과도하게 비방하지 말아주세요.
`;

const WikiHome = () => {
  return (
    <div className="bg-middleBlack px-6 pb-8 pt-3 sm:px-14 sm:py-10">
      <ContentViewer content={WIKI_HOME_INTRO_MARKDOWN} />
      <WikiRecentDocSection />
    </div>
  );
};

export default WikiHome;
