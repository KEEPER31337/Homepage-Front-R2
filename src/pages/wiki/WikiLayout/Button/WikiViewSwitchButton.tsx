import React from 'react';
import { useMatch, useNavigate } from 'react-router-dom';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { MdOutlineHome, MdOutlineLibraryBooks } from 'react-icons/md';

const WIKI_HOME_PATH = '/wiki/home';
const WIKI_ARCHIVE_PATH = '/wiki/archive';

const WikiViewSwitchButton = () => {
  const navigate = useNavigate();
  const isHome = useMatch(WIKI_HOME_PATH) !== null;
  const isArchive = useMatch(WIKI_ARCHIVE_PATH) !== null;
  const currentPath = (isHome && WIKI_HOME_PATH) || (isArchive && WIKI_ARCHIVE_PATH) || null;

  const handleWikiView = (event: React.MouseEvent<HTMLElement>, newPath: string | null) => {
    if (!newPath) return;
    navigate(newPath);
  };

  return (
    <ToggleButtonGroup exclusive size="small" value={currentPath} onChange={handleWikiView}>
      <ToggleButton value={WIKI_HOME_PATH} aria-label="대문">
        <MdOutlineHome size="20" />
      </ToggleButton>
      <ToggleButton value={WIKI_ARCHIVE_PATH} aria-label="아카이브" title="아카이브">
        <MdOutlineLibraryBooks size="20" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default WikiViewSwitchButton;
