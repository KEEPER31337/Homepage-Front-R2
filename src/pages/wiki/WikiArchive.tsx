import React from 'react';
import { Link } from 'react-router-dom';
import { useGetWikiArchiveQuery, useGetWikiTagListQuery } from '@api/wikiApi';
import WikiUpdatedAt from '@pages/wiki/shared/WikiUpdatedAt';

interface ArchiveSectionProps {
  id: string;
  heading: string;
  items?: { to: string; label: string; updatedAt?: string }[];
  isError: boolean;
  children: React.ReactNode;
}

const ArchiveSection = ({ id, heading, items, isError, children }: ArchiveSectionProps) => (
  <section id={id} className="scroll-mt-24">
    <div className="mb-3 flex items-center justify-between border-b border-white/30 pb-2">
      <h2 className="text-[22px] font-bold leading-[23px] text-white">
        {heading}
        {items && <span className="ml-2 text-[13px] font-normal text-white/70">{items.length}개</span>}
      </h2>
      {children}
    </div>
    {items?.length ? (
      <ul className="list-disc text-[13px] leading-relaxed marker:text-white/60 sm:columns-2 sm:gap-x-2">
        {items.map(({ to, label, updatedAt }) => (
          <li key={to} className="ml-5 break-inside-avoid break-words py-1">
            <Link to={to} className="text-pointBlue hover:underline">
              {label}
            </Link>
            {updatedAt && <WikiUpdatedAt updatedAt={updatedAt} />}
          </li>
        ))}
      </ul>
    ) : (
      <output className="text-[13px] text-white/70">
        {items ? '등록된 항목이 없습니다.' : isError ? '목록을 불러오지 못했습니다.' : '불러오는 중…'}
      </output>
    )}
  </section>
);

const WikiArchive = () => {
  const docs = useGetWikiArchiveQuery();
  const tags = useGetWikiTagListQuery();

  return (
    <div className="space-y-10 bg-middleBlack px-6 py-8 sm:px-14 sm:py-10">
      <ArchiveSection
        id="documents"
        heading="전체 문서"
        items={docs.data?.map(({ docId, title, updatedAt }) => ({
          to: `/wiki/view/${docId}`,
          label: title,
          updatedAt,
        }))}
        isError={docs.isError}
      >
        <a href="#tags" className="text-[13px] text-pointBlue hover:underline">
          태그 목록 ↓
        </a>
      </ArchiveSection>
      <ArchiveSection
        id="tags"
        heading="태그 목록"
        items={tags.data?.map(({ tagId, name }) => ({ to: `/wiki/tag/${tagId}`, label: name }))}
        isError={tags.isError}
      >
        <a href="#documents" className="text-[13px] text-pointBlue hover:underline">
          전체 문서 ↑
        </a>
      </ArchiveSection>
    </div>
  );
};

export default WikiArchive;
