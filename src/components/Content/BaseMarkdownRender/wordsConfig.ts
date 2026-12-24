import pierreDark from '@pierre/highlights/themes/pierre-dark';
import { createHighlightsPlugin } from '@pierre/words/highlights';
import type { Components, PluginConfig } from '@pierre/words/react';

// 참조를 모듈 스코프에 고정해야 @pierre/words가 완료된 블록 출력을 재사용합니다.
export const wordsComponents: Components = {
  a: (html) =>
    /^<a [^>]*href="(?:https?:)?\/\//i.test(html)
      ? html.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
      : html,
};

export const wordsPlugins: PluginConfig = {
  code: createHighlightsPlugin({
    theme: pierreDark,
  }),
};
