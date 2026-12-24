// tsconfig.json의 moduleResolution이 "node"(Node10)여서 package.json exports 서브경로를
// 직접 해석하지 못하므로, 실제 dist 타입 정의로 연결합니다.
declare module '@pierre/words/react' {
  export * from '@pierre/words/dist/react';
}

declare module '@pierre/words/highlights' {
  export * from '@pierre/words/dist/highlights';
}

declare module '@pierre/highlights/themes/pierre-dark' {
  export { default } from '@pierre/highlights/dist/themes/pierre-dark';
}
