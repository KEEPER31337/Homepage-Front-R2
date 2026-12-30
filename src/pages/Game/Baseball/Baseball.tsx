import React, { useState } from 'react';
import { useGameStartMutation, useGetBaseBallStatusQuery, useGetGameInfoQuery } from './api/baseballApi';
import GamePlay from './screens/GamePlay';
import GameStart from './screens/GameStart';

const Baseball = () => {
  const [bettingPoint, setBettingPoint] = useState<string>('');
  const { data: gameInfo } = useGetGameInfoQuery();
  const { mutate: gameStart, data: startData } = useGameStartMutation();
  const { data: baseballStatus } = useGetBaseBallStatusQuery();

  const handleStart = () => {
    gameStart({ bettingPoint: Number(bettingPoint) });
  };

  if (!gameInfo || !baseballStatus) return null;
  return (
    <div className="relative grid h-full select-none place-items-center bg-mainBlack font-orbitron">
      {baseballStatus.status !== 'NOT_START' ? (
        <GamePlay
          isPlaying={baseballStatus.status === 'PLAYING'}
          gameInfo={gameInfo}
          initEarnablePoint={startData?.earnablePoint ?? 0}
        />
      ) : (
        <GameStart
          gameInfo={gameInfo}
          onStart={handleStart}
          bettingPoint={bettingPoint}
          setBettingPoint={setBettingPoint}
        />
      )}
    </div>
  );
};

export default Baseball;
