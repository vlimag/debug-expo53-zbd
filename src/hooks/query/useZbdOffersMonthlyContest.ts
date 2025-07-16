import { useMemo } from 'react';

// Utils
import { getNextMultiplierAndRequiredSats } from '../../utils/contests';

// Hooks
import { useUserContestEarnings } from './useUserContestEarnings';
import { useActiveContest } from './zbd-offers/useActiveContest';
import { useContestSatsMultiplier } from './zbd-offers/useContestSatsMultiplier';
import { useUserContestEntries } from './zbd-offers/useUserContestEntries';

export const useZbdOffersMonthlyContest = ({ enabled }: { enabled: boolean }) => {
  const {
    data: activeContestData,
    isLoading: isLoadingActiveContest,
    isError: isErrorActiveContest,
  } = useActiveContest({ enabled });

  const {
    data: userContestEarningsData,
    isLoading: isLoadingUserContestEarnings,
    isError: isErrorUserContestEarnings,
  } = useUserContestEarnings({ enabled });

  const {
    data: contestSatsMultiplierData,
    isLoading: isLoadingContestSatsMultiplier,
    isError: isErrorContestSatsMultiplier,
  } = useContestSatsMultiplier({ enabled });

  const {
    data: userContestTicketsData,
    isLoading: isLoadingUserContestTickets,
    isError: isErrorUserContestTickets,
  } = useUserContestEntries({ enabled });

  const isLoadingOrErrorOrNoData =
    isLoadingActiveContest ||
    isLoadingUserContestEarnings ||
    isLoadingContestSatsMultiplier ||
    isLoadingUserContestTickets ||
    isErrorActiveContest ||
    isErrorUserContestEarnings ||
    isErrorContestSatsMultiplier ||
    isErrorUserContestTickets ||
    activeContestData === undefined ||
    userContestEarningsData === undefined ||
    contestSatsMultiplierData === undefined ||
    userContestTicketsData === undefined;

  const { currentMultiplier, nextMultiplier, requiredSats, percentageCompleted } = useMemo(
    () =>
      isLoadingOrErrorOrNoData
        ? { currentMultiplier: 1, nextMultiplier: 0, requiredSats: 0, percentageCompleted: 0 }
        : getNextMultiplierAndRequiredSats({
            totalEarnedSats: userContestEarningsData,
            satsMultipliers: contestSatsMultiplierData,
          }),
    [userContestEarningsData, contestSatsMultiplierData, isLoadingOrErrorOrNoData]
  );

  return {
    hasContest: isLoadingOrErrorOrNoData ? false : !!activeContestData,
    contestDeadline: activeContestData?.end_time,
    contestUsdPrize: activeContestData?.total_prize_usd,
    contestTitle: activeContestData?.title,
    numberOfEntries: (userContestTicketsData?.entries ?? 0) * currentMultiplier,
    neededSatsForNextMultiplier: requiredSats,
    percentageCompleted,
    nextMultiplier,
    maxMultiplier: contestSatsMultiplierData?.[contestSatsMultiplierData.length - 1]?.multiplier ?? null,
  };
};
