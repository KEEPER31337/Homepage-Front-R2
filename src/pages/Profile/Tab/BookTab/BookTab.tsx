import React from 'react';
import Typography from '@mui/material/Typography';
import { useGetExecutiveInfoQuery } from '@api/dutyManageApi';
import {
  useGetBorrowedBookListQuery,
  useRequestReturnBookMutation,
  useCancelReturnBookMutation,
  useCancelBorrowBookMutation,
} from '@api/libraryApi';
import { MEMBER_ROLE } from '@constants/member';
import BookCard from './Card/BookCard';
import BookGuide from './Guide/BookGuide';
import ProfileLink from '@components/Link/ProfileLink';

const MAX_BORROWABLE_BOOKS = 5;

const BookTab = () => {
  const { data: borrowedBookListData } = useGetBorrowedBookListQuery({ page: 0, size: MAX_BORROWABLE_BOOKS });
  const { data: executiveInfos } = useGetExecutiveInfoQuery();
  const { mutate: requestReturnBookMutation } = useRequestReturnBookMutation();

  const { mutate: cancelReturnBookMutation } = useCancelReturnBookMutation();
  const { mutate: cancelBorrowBookMutation } = useCancelBorrowBookMutation();

  const librarian = executiveInfos?.find((role) => role.jobName === MEMBER_ROLE.사서);

  const borrowLength = borrowedBookListData?.content?.filter((bookInfo) => bookInfo.status === '대출대기').length;
  const returnLength = borrowedBookListData?.content?.filter((bookInfo) => bookInfo.status === '반납대기').length;

  const renderBookCard = (status: string, mutationCallback: (id: number) => void) => {
    const booksToRender = borrowedBookListData?.content?.filter((bookInfo) => bookInfo.status === status) || [];

    if (!booksToRender.length && status !== '대출중') return null;

    return (
      <div className="flex flex-col">
        <Typography className="pl-1 text-pointBlue">{status}</Typography>
        <div className="flex flex-wrap">
          {/* TODO: 실제 도서 카드는 borrowInfoId를 key로 사용하고 빈 슬롯과 분리하기 */}
          {Array.from(status === '대출중' ? { length: 5 } : { length: booksToRender.length }, (v, i) => i).map(
            (index) => (
              <BookCard
                key={index}
                index={index + 1}
                bookInfo={booksToRender[index]}
                onClick={() => mutationCallback(booksToRender[index]?.borrowInfoId)}
              />
            ),
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex w-full flex-col space-y-4">
      <div className="flex flex-col xl:flex-row xl:space-x-2">
        <BookGuide>
          총 대출가능 도서수는 <span className="text-pointBlue">5</span>권입니다.
        </BookGuide>
        <BookGuide>
          대출기간은 승인된 대출일자로 부터 <span className="text-pointBlue">14</span>일간 입니다.
        </BookGuide>
        <BookGuide>
          도서 관련 문의는 사서(
          <span className="text-pointBlue">
            <ProfileLink memberId={librarian?.memberId}>{librarian?.realName ?? ''}</ProfileLink>
          </span>
          )에게 문의 가능합니다.
        </BookGuide>
      </div>
      <div className="flex flex-col space-y-4 overflow-y-auto">
        {renderBookCard('대출중', requestReturnBookMutation)}
        <div className="flex flex-row flex-wrap">
          {renderBookCard('대출대기', cancelBorrowBookMutation)}
          {renderBookCard('반납대기', cancelReturnBookMutation)}
        </div>
        <div className="flex w-full flex-col items-center space-y-1">
          {borrowLength === 0 && <Typography>대출대기가 없습니다</Typography>}
          {returnLength === 0 && <Typography>반납대기가 없습니다</Typography>}
        </div>
      </div>
    </div>
  );
};

export default BookTab;
