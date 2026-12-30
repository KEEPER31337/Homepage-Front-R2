import { useSearchParams } from 'react-router-dom';

const usePagination = (pageKey = 'page') => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get(pageKey) ?? 1) - 1;

  const getRowNumber = ({ size = 10, index }: { size?: number; index: number }) => {
    return size * page + (index + 1);
  };

  const setPage = (newPage: number) => {
    setSearchParams({ ...Object.fromEntries(searchParams), [pageKey]: String(newPage) });
  };

  return { page, getRowNumber, setPage };
};

export default usePagination;
