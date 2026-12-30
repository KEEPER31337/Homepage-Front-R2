import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { GameRankInfo } from '@api/dto';
import { gameKeys } from '@api/gameApi';
import { useApiError } from '@hooks/useGetApiError';
import { GameInfo, GameResultInfo, GameStatus } from './baseballDto';

export const baseballKeys = {
  base: ['game'] as const,
  game_info: ['game_info'] as const,
  status: ['status'] as const,
  result: ['result'] as const,
  gameRank: () => [...baseballKeys.base, 'rank'] as const,
};

const useGetGameInfoQuery = () => {
  const fetcher = () => axios.get('/game/baseball/game-info').then(({ data }) => data);

  return useQuery<GameInfo>({ queryKey: baseballKeys.game_info, queryFn: fetcher });
};

type BaseballStatus = { status: GameStatus; baseballPerDay: number };

const useGetBaseBallStatusQuery = () =>
  useQuery<BaseballStatus>({
    queryKey: baseballKeys.status,
    queryFn: ({ signal }) => axios.get<BaseballStatus>('/game/baseball/status', { signal }).then(({ data }) => data),
  });

const useGameStartMutation = () => {
  const { handleError } = useApiError({
    400: {
      40001: () => {
        toast.error('포인트가 부족합니다.');
      },
    },
  });

  const fetcher = ({ bettingPoint }: { bettingPoint: number }) =>
    axios.post('/game/baseball/start', { bettingPoint }).then(({ data }) => data);

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fetcher,
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: baseballKeys.status, exact: true });
      queryClient.setQueryData<BaseballStatus>(baseballKeys.status, (previous) =>
        previous ? { ...previous, status: 'PLAYING' } : previous,
      );

      const myGameInfo: { todayTotalEarnedPoint: number; currentMemberPoint: number } | undefined =
        queryClient.getQueryData(gameKeys.myInfo);

      if (myGameInfo) {
        queryClient.setQueryData(gameKeys.myInfo, {
          ...myGameInfo,
          currentMemberPoint: myGameInfo.currentMemberPoint - data.bettingPoint,
        });
      }
    },
    onError: (err) => handleError(err, 40001),
  });
};

const useGuessMutation = () => {
  const fetcher = ({ guessNumber }: { guessNumber: string }) =>
    axios.post('/game/baseball/guess', { guessNumber }).then(({ data }) => data);

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fetcher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: baseballKeys.result });
    },
  });
};

const useGetResultQuery = () => {
  const fetcher = () => axios.get('/game/baseball/result').then(({ data }) => data);
  return useQuery<GameResultInfo>({ queryKey: baseballKeys.result, queryFn: fetcher });
};

const useGetGameRank = () => {
  const fetcher = () => axios.get('/game/rank').then(({ data }) => data);

  return useQuery<GameRankInfo[]>({ queryKey: baseballKeys.gameRank(), queryFn: fetcher });
};

export {
  useGetGameInfoQuery,
  useGetBaseBallStatusQuery,
  useGameStartMutation,
  useGuessMutation,
  useGetResultQuery,
  useGetGameRank,
};
