import React, { useState } from 'react';
import { Typography } from '@mui/material';
import { isAxiosError } from 'axios';
import { useAttendSeminarMutation, useGetAvailableSeminarInfoQuery, useGetSeminarInfoQuery } from '@api/seminarApi';
import FilledButton from '@components/Button/FilledButton';
import Countdown from '../Countdown/Countdown';
import SeminarInput from '../Input/SeminarInput';
import SeminarAttendStatus from '../Status/SeminarAttendStatus';

interface ErrorResponse {
  message: string;
}

const MemberCardContent = ({ seminarId }: { seminarId: number }) => {
  const { data: seminarData } = useGetSeminarInfoQuery(seminarId);
  const { data: availableSeminarData } = useGetAvailableSeminarInfoQuery();
  const { mutate: attend, data: attendData, error } = useAttendSeminarMutation(seminarId);

  const [inputCode, setInputCode] = useState('');

  const unableSeminar = !availableSeminarData?.id || availableSeminarData.id !== seminarData?.id;
  const submittedStatus = attendData?.data.statusType;
  const attendStatus = submittedStatus && submittedStatus !== 'PERSONAL' ? submittedStatus : seminarData?.statusType;
  const errorMessage = isAxiosError<ErrorResponse>(error) ? error.response?.data?.message : undefined;
  const incorrectCodeMsg = errorMessage?.slice(errorMessage.indexOf(':') + 1).trim();

  return (
    <div className={`${unableSeminar && 'opacity-50'}`}>
      <Typography className="!mt-[16px] !text-h3 !font-bold">{seminarData?.name} 세미나</Typography>
      <p className="mb-[14px] mt-[26px]">출석 코드</p>
      <div className="mb-[15px]">
        <SeminarInput
          disabled={unableSeminar}
          helperText={incorrectCodeMsg}
          setInputCode={(res: string) => setInputCode(res)}
          inputCode={unableSeminar ? '' : inputCode}
        />
      </div>
      <div className="mx-auto mt-[20px] flex h-[60px] w-[146px] justify-between">
        <div className="grid content-between">
          <div>출석</div>
          <div>지각</div>
        </div>
        <div className="grid content-between text-right">
          {seminarData && (
            <>
              <Countdown startTime={seminarData.attendanceStartTime} endTime={seminarData.attendanceCloseTime} />
              <Countdown startTime={seminarData.attendanceCloseTime} endTime={seminarData.latenessCloseTime} />
            </>
          )}
        </div>
      </div>
      <div className="mt-[39px] flex justify-center">
        {attendStatus === 'ATTENDANCE' || attendStatus === 'LATENESS' || attendStatus === 'ABSENCE' ? (
          <SeminarAttendStatus status={attendStatus} />
        ) : (
          <FilledButton onClick={() => attend(inputCode)} disabled={unableSeminar}>
            출석
          </FilledButton>
        )}
      </div>
    </div>
  );
};

export default MemberCardContent;
