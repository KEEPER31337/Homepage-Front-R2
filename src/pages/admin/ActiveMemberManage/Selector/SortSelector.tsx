import React from 'react';
import Selector from '@components/Selector/Selector';

export type SortInfo = {
  generation: '내림차순' | '오름차순';
  realName: '가나다순' | '역순';
};

interface SortSelectorProps {
  sortInfo: SortInfo;
  onChange: (sortInfo: SortInfo) => void;
}

const generationOptions = ['내림차순', '오름차순'].map((id) => ({ id, content: id }));
const realNameOptions = ['가나다순', '역순'].map((id) => ({ id, content: id }));

const SortSelector = ({ sortInfo, onChange }: SortSelectorProps) => (
  <div className="mb-5 flex space-x-2">
    <Selector
      className="w-32"
      label="기수"
      value={sortInfo.generation}
      onChange={(e) => onChange({ ...sortInfo, generation: e.target.value as SortInfo['generation'] })}
      options={generationOptions}
    />
    <Selector
      className="w-32"
      label="이름"
      value={sortInfo.realName}
      onChange={(e) => onChange({ ...sortInfo, realName: e.target.value as SortInfo['realName'] })}
      options={realNameOptions}
    />
  </div>
);

export default SortSelector;
