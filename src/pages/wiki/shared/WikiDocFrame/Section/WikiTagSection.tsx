import React from 'react';
import { Link } from 'react-router-dom';
import { VscTag } from 'react-icons/vsc';
import { WikiTag } from '@api/wikiDto';

interface WikiTagSectionProps {
  tags: WikiTag[];
}

const WikiTagSection = ({ tags }: WikiTagSectionProps) => {
  if (tags.length === 0) return null;

  return (
    <ul
      aria-label="태그"
      className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5 text-pointBlue"
    >
      {tags.map(({ tagId, name }, index) => (
        <li key={tagId} className="flex min-w-0 items-start gap-1.5">
          {index === 0 && <VscTag className="h-5 shrink-0 text-white/55" aria-hidden />}
          <Link to={`/wiki/tag/${tagId}`} className="min-w-0 break-words hover:underline">
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default WikiTagSection;
