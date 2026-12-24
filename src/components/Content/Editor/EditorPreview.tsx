import React, { type Ref } from 'react';
import BaseMarkdownRender from '../BaseMarkdownRender';

export interface EditorPreviewProps {
  source: string;
  cjk?: boolean;
  math?: boolean;
  className?: string;
  scrollContainerRef?: Ref<HTMLDivElement>;
}

const EditorPreview = ({ source, cjk = true, math = true, className = '', scrollContainerRef }: EditorPreviewProps) => {
  return (
    <div
      ref={scrollContainerRef}
      className={`min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain bg-middleBlack ${className}`}
    >
      <BaseMarkdownRender source={source} cjk={cjk} math={math} className="content-markdown--preview px-5 pb-10 pt-4" />
    </div>
  );
};

export default EditorPreview;
