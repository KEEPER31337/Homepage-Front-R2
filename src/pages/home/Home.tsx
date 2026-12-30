import React, { useRef, useState } from 'react';
import { Collapse, Fab } from '@mui/material';
import { VscAdd, VscDash } from 'react-icons/vsc';
import backgroundGalaxyImage from '@assets/home/background_galaxy.png';
import { useMeQuery } from '@api/meApi';
import Activity from './Activity';
import Excellence from './Excellence';
import History from './History';
import Intro from './Intro';
import Trendings from './Trendings';

const Home = () => {
  const { data: member, isPending } = useMeQuery();

  const [expandedByMember, setExpandedByMember] = useState(false);
  const isAboutExpanded = expandedByMember || (!isPending && !member);

  const aboutStartRef = useRef<HTMLDivElement>(null);
  const mainStartRef = useRef<HTMLDivElement>(null);

  const handleAboutToggle = () => {
    if (isAboutExpanded) {
      mainStartRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      aboutStartRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

    setExpandedByMember((prev) => !prev);
  };

  return (
    <div
      ref={mainStartRef}
      className="-mt-14 w-full bg-contain bg-repeat sm:-mt-header"
      style={{ backgroundImage: `url(${backgroundGalaxyImage})` }}
    >
      <Intro />
      <Collapse ref={aboutStartRef} in={isAboutExpanded}>
        <Activity />
      </Collapse>
      <Collapse in={isAboutExpanded} style={{ transitionDelay: isAboutExpanded ? '500ms' : '0ms' }}>
        <Excellence />
      </Collapse>
      <Collapse in={isAboutExpanded} style={{ transitionDelay: isAboutExpanded ? '500ms' : '0ms' }}>
        <History />
      </Collapse>
      <Trendings />
      {member && (
        <Fab
          variant="extended"
          size="medium"
          color="secondary"
          className="!fixed bottom-5 right-5"
          onClick={handleAboutToggle}
        >
          {isAboutExpanded ? (
            <>
              <VscDash className="mr-2" />
              소개글 접기
            </>
          ) : (
            <>
              <VscAdd className="mr-2" />
              소개글 펼치기
            </>
          )}
        </Fab>
      )}
    </div>
  );
};

export default Home;
