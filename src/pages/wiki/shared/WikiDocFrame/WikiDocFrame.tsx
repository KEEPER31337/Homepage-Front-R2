import React from 'react';
import { Link } from 'react-router-dom';
import { VscBook, VscEdit, VscHistory } from 'react-icons/vsc';
import { WikiDocument, WikiRevision } from '@api/wikiDto';
import ContentViewer from '@components/Content/Viewer/ContentViewer';
import WikiAdjacentDocNavSection from './Section/WikiAdjacentDocNavSection';
import WikiRevisionNoticeSection from './Section/WikiRevisionNoticeSection';
import WikiTagSection from './Section/WikiTagSection';

type WikiDocFrameProps =
  | { mode: 'document'; view: WikiDocument }
  | { mode: 'revision'; view: WikiRevision }
  | { mode: 'history'; view: WikiDocument | Pick<WikiDocument, 'docId' | 'title'>; children: React.ReactNode };

const WikiDocFrame = (props: WikiDocFrameProps) => {
  const { view } = props;
  const { docId, title } = view;
  const doc = 'tags' in view ? view : undefined;

  return (
    <div className="space-y-8 sm:space-y-12">
      <article className="bg-middleBlack px-6 py-6 sm:px-14 sm:py-10">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-white/15 pb-5 text-[13px] leading-5">
          <div className={doc?.tags.length ? 'col-span-full' : undefined}>
            <h1 className="min-w-0 break-keep text-2xl font-bold leading-tight text-white [overflow-wrap:anywhere] [text-wrap:balance] sm:text-h1">
              {title}
            </h1>
          </div>
          {doc && <WikiTagSection tags={doc.tags} />}
          <nav aria-label="문서 도구" className="flex items-center gap-4 text-white/80">
            {doc && (
              <Link to={`/wiki/write/${docId}`} className="flex items-center gap-1 hover:text-pointBlue">
                <VscEdit aria-hidden size={15} /> 편집
              </Link>
            )}
            {props.mode === 'history' ? (
              <Link to={`/wiki/view/${docId}`} className="flex items-center gap-1 hover:text-pointBlue">
                <VscBook aria-hidden size={15} /> 본문
              </Link>
            ) : (
              <Link to={`/wiki/view/${docId}/revisions`} className="flex items-center gap-1 hover:text-pointBlue">
                <VscHistory aria-hidden size={15} /> 기록
              </Link>
            )}
          </nav>
        </header>
        <div className="py-5">
          {props.mode === 'revision' && <WikiRevisionNoticeSection docId={docId} revisionNo={props.view.revisionNo} />}
          {props.mode === 'history' ? (
            props.children
          ) : props.view.content.trim() ? (
            <ContentViewer content={props.view.content} />
          ) : (
            <p className="py-6 text-sm text-white/60">내용이 없습니다.</p>
          )}
        </div>
      </article>
      {doc && <WikiAdjacentDocNavSection previousDoc={doc.previousDoc} nextDoc={doc.nextDoc} />}
    </div>
  );
};

export default WikiDocFrame;
