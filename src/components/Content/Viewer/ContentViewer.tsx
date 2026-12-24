import React from 'react';
import BaseMarkdownRender from '../BaseMarkdownRender';

export interface ContentViewerProps {
  content: string;
  className?: string;
  cjk?: boolean;
  math?: boolean;
}

const ContentViewer = ({ content, className = '', cjk = true, math = true }: ContentViewerProps) => {
  return <BaseMarkdownRender source={content} cjk={cjk} math={math} className={className} />;
};

export default ContentViewer;
