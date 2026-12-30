import React, { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import TextTimer from '@components/Typography/TextTimer';

interface CountdownProps {
  startTime: DateTime | null;
  endTime: DateTime | null;
}

const ScheduledCountdown = ({ startTime, endTime }: { startTime: DateTime; endTime: DateTime }) => {
  const [now, setNow] = useState(() => DateTime.now());

  useEffect(() => {
    const nextTransition = now < startTime ? startTime : now < endTime ? endTime : null;
    if (!nextTransition) return;

    const delay = Math.min(nextTransition.diffNow().toMillis(), 2_147_483_647);
    const timeout = setTimeout(() => setNow(DateTime.now()), delay);
    return () => clearTimeout(timeout);
  }, [startTime, endTime, now]);

  if (now < startTime) return <div>{endTime.diff(startTime).toFormat('mm:ss')}</div>;
  if (now >= endTime) return <div>마감</div>;

  return (
    <div>
      <TextTimer expirationTime={endTime} />
    </div>
  );
};

const Countdown = ({ startTime, endTime }: CountdownProps) => {
  if (!startTime || !endTime) return <div>--:--</div>;

  return (
    <ScheduledCountdown key={`${startTime.toMillis()}:${endTime.toMillis()}`} startTime={startTime} endTime={endTime} />
  );
};

export default Countdown;
