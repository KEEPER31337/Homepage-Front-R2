import React, { useEffect, useRef, useState } from 'react';
import { AuthCodeRef } from 'react-auth-code-input';
import { CiBaseball } from 'react-icons/ci';
import { useGuessMutation, useGetResultQuery } from '../api/baseballApi';
import { GameInfo, ResultInfo } from '../api/baseballDto';
import CountdownBar from '../components/CountdownBar';
import InfoModal, { InfoType } from '../components/InfoModal';
import NoticeEnd from '../components/NoticeEnd';
import NumberInput from '../components/NumberInput';
import PointInfo from '../components/PointInfo';
import TurnInfoBoard from '../components/TurnInfoBoard';

const INITIAL_TIME_PER_TURN = 30;

interface GamePlayProps {
  isPlaying: boolean;
  gameInfo: GameInfo;
  initEarnablePoint: number;
}

const GamePlay = ({ isPlaying, gameInfo, initEarnablePoint }: GamePlayProps) => {
  const [isTurnStart, setIsTurnStart] = useState(true);
  const [guessNumber, setGuessNumber] = useState('');
  const isDuplicated = guessNumber.length !== new Set(guessNumber).size;
  const [turnRemainTime, setTurnRemainTime] = useState(INITIAL_TIME_PER_TURN);
  const [infoModalSetting, setInfoModalSetting] = useState<{
    type: InfoType;
    result: ResultInfo | null;
  }>({
    type: 'result',
    result: null,
  });
  const { data: currentGameCondition, refetch: refetchCurrentGameCondition } = useGetResultQuery();
  const gameResults = currentGameCondition?.results ?? [];
  const earnablePoint = currentGameCondition?.earnablePoint ?? initEarnablePoint;
  const isWin = gameResults.at(-1)?.strike === gameInfo.guessNumberLength;
  const isLose = gameResults.length === gameInfo.tryCount && !isWin;
  const isGameOver = isWin || isLose;

  const AuthInputRef = useRef<AuthCodeRef>(null);
  const { mutate: guess } = useGuessMutation();

  const handleGuessClick = () => {
    guess(
      { guessNumber },
      {
        onSuccess: (data) => {
          AuthInputRef.current?.clear();
          setInfoModalSetting({ type: 'result', result: data.results.at(-1) });
          setIsTurnStart(false);
        },
      },
    );
  };

  useEffect(() => {
    if (isPlaying && !isGameOver && turnRemainTime === 0) {
      setInfoModalSetting({
        type: 'next',
        result: null,
      });
      refetchCurrentGameCondition();
      setIsTurnStart(false);
    }
  }, [isPlaying, isGameOver, refetchCurrentGameCondition, turnRemainTime]);

  useEffect(() => {
    if (currentGameCondition) {
      setTurnRemainTime(currentGameCondition.remainedSecond);
    }
  }, [currentGameCondition]);

  return (
    <div>
      <PointInfo earnablePoint={earnablePoint} />
      <div className="mt-6 space-y-8 md:mt-4 md:space-y-6">
        <CountdownBar
          isTurnStart={!isGameOver && isTurnStart}
          initialTimePerTurn={INITIAL_TIME_PER_TURN}
          turnRemainTime={turnRemainTime}
          setTurnRemainTime={setTurnRemainTime}
        />
        <TurnInfoBoard isWin={isWin} results={gameResults} round={gameInfo.tryCount} />
        {!isGameOver && (
          <div className="flex items-center space-x-4">
            <NumberInput
              AuthInputRef={AuthInputRef}
              onChange={(res: string) => setGuessNumber(res)}
              error={isDuplicated}
            />
            <button
              type="button"
              className="group enabled:cursor-pointer enabled:hover:rounded-full enabled:hover:bg-pointBlue/20"
              onClick={handleGuessClick}
              disabled={guessNumber.length !== gameInfo.guessNumberLength || isDuplicated}
            >
              <CiBaseball size={50} className="fill-pointBlue group-disabled:fill-pointBlue/20" />
            </button>
          </div>
        )}
      </div>
      {!isTurnStart && (
        <InfoModal
          infoType={infoModalSetting.type}
          result={infoModalSetting.result}
          onClose={() => {
            if (!isGameOver) setTurnRemainTime(INITIAL_TIME_PER_TURN);
            setIsTurnStart(true);
          }}
        />
      )}
      {isWin && <NoticeEnd endType="win" />}
      {isLose && <NoticeEnd endType="lose" />}
    </div>
  );
};

export default GamePlay;
