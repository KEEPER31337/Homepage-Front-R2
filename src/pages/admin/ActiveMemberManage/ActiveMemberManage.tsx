import React, { useState } from 'react';
import { useGetMembersQuery } from '@api/memberApi';
import { MultiAutoCompleteValue } from '@components/Input/AutoComplete';
import PageTitle from '@components/Typography/PageTitle';
import MemberTypeChangeButton from './Button/MemberTypeChangeButton';
import MemberTypeChangeInput from './Input/MemberTypeChangeInput';
import MemberTypeSection from './Section/MemberTypeSection';
import SortSelector, { type SortInfo } from './Selector/SortSelector';

const ActiveMemberManage = () => {
  const [selectedMemberList, setSelectedMemberList] = useState<MultiAutoCompleteValue>([]);
  const [sortInfo, setSortInfo] = useState<SortInfo>({
    generation: '내림차순',
    realName: '가나다순',
  });

  const { data: members = [] } = useGetMembersQuery();

  const sortedMembers = members.toSorted((a, b) => {
    const generationDiff = parseFloat(a.generation) - parseFloat(b.generation);
    if (generationDiff !== 0) {
      return sortInfo.generation === '내림차순' ? -generationDiff : generationDiff;
    }

    const nameDiff = a.realName.localeCompare(b.realName);
    return sortInfo.realName === '가나다순' ? nameDiff : -nameDiff;
  });

  return (
    <div>
      <PageTitle>활동 인원 관리</PageTitle>
      <SortSelector sortInfo={sortInfo} onChange={setSortInfo} />
      <MemberTypeSection
        memberList={sortedMembers}
        selectedMemberList={selectedMemberList}
        setSelectedMemberList={setSelectedMemberList}
      />
      <div className="flex w-full flex-col sm:flex-row">
        <MemberTypeChangeInput
          memberList={members}
          selectedMemberList={selectedMemberList}
          setSelectedMemberList={setSelectedMemberList}
        />
        <MemberTypeChangeButton selectedMemberList={selectedMemberList} setSelectedMemberList={setSelectedMemberList} />
      </div>
    </div>
  );
};

export default ActiveMemberManage;
