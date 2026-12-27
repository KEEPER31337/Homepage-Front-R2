import React from 'react';
import { Markdown } from '@pierre/words/react';
import { wordsComponents, wordsPlugins } from './wordsConfig';
import './contentMarkdown.css';

export interface BaseMarkdownRenderProps {
  source?: string;
  cjk?: boolean;
  math?: boolean;
  className?: string;
}

const BaseMarkdownRender = ({ source = '', cjk = true, math = true, className = '' }: BaseMarkdownRenderProps) => {
  return (
    <Markdown
      className={`content-markdown ${className}`.trim()}
      mode="static"
      cjk={cjk}
      math={math}
      components={wordsComponents}
      plugins={wordsPlugins}
    >
      {source}
    </Markdown>
  );
};

export default BaseMarkdownRender;
