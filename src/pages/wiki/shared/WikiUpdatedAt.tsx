import React from 'react';
import { DateTime } from 'luxon';

const WikiUpdatedAt = ({ updatedAt }: { updatedAt: string }) => (
  <time
    dateTime={updatedAt.replace(' ', 'T')}
    title={`최근 수정일 ${updatedAt}`}
    className="ml-2 whitespace-nowrap text-[12px] text-white/60"
  >
    {DateTime.fromSQL(updatedAt).toRelative({ locale: 'ko' })}
  </time>
);

export default WikiUpdatedAt;
