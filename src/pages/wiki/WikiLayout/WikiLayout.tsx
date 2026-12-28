import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import OutlinedButton from '@components/Button/OutlinedButton';
import PageTitle from '@components/Typography/PageTitle';
import WikiViewSwitchButton from './Button/WikiViewSwitchButton';
import WikiSearchSection from './Section/WikiSearchSection';

const WikiLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleWriteButtonClick = () => {
    navigate('/wiki/write');
  };

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-4 pb-5 sm:items-start sm:gap-y-0">
        <div className="[&>h1]:!mb-0 sm:[&>h1]:!mb-8">
          <PageTitle>위키</PageTitle>
        </div>
        <OutlinedButton className="max-sm:!px-3" onClick={handleWriteButtonClick}>
          문서 작성
        </OutlinedButton>
        <div className="col-span-full min-w-0 sm:col-span-1 sm:self-center">
          <WikiSearchSection key={pathname} />
        </div>
        <div className="col-span-full flex justify-end sm:col-span-1">
          <WikiViewSwitchButton />
        </div>
      </div>
      <Outlet />
    </div>
  );
};

export default WikiLayout;
