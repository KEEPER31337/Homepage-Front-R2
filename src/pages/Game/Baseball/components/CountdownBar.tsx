import React, { useEffect } from 'react';

interface CountdownBarProps {
  isTurnStart: boolean;
  initialTimePerTurn: number;
  turnRemainTime: number;
  setTurnRemainTime: React.Dispatch<React.SetStateAction<number>>;
}

const CountdownBar = ({ isTurnStart, initialTimePerTurn, turnRemainTime, setTurnRemainTime }: CountdownBarProps) => {
  const isCountingDown = isTurnStart && turnRemainTime > 0;
  const countPercentage = (Math.max(turnRemainTime - 1, 0) / (initialTimePerTurn - 1)) * 100;
  const animation =
    turnRemainTime === 0 || turnRemainTime === initialTimePerTurn
      ? 'transition-none'
      : 'transition-all duration-1000 ease-linear';

  useEffect(() => {
    if (!isCountingDown) return;

    const interval = setInterval(() => {
      setTurnRemainTime((remaining) => Math.max(remaining - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isCountingDown, setTurnRemainTime]);

  return (
    <div>
      <div className="bg-pointGray h-6 md:w-[350px]">
        <div style={{ width: `${countPercentage}%` }} className={`h-6 bg-pointBlue ${animation}`} />
      </div>
    </div>
  );
};

export default CountdownBar;
