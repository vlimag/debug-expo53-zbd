// Types
import { GET_ACTIVE_CONTEST, EARN_USER_CONTEST_EARNINGS, GET_USER_CONTEST_ENTRIES } from '../constants/queries';
import { MagnetoZbdContestSatsMultiplierType } from '../types/earn/zbd-offers';

// Utils
import { queryClient } from './react-query';

export const getNextMultiplierAndRequiredSats = ({
  totalEarnedSats,
  satsMultipliers,
}: {
  totalEarnedSats: number;
  satsMultipliers: MagnetoZbdContestSatsMultiplierType['data'];
}) => {
  const nextTierIndex = satsMultipliers.findIndex((multiplier) => multiplier.sats_threshold > totalEarnedSats);

  if (nextTierIndex === -1) {
    return {
      currentMultiplier: satsMultipliers[satsMultipliers.length - 1]?.multiplier || 1,
      nextMultiplier: null,
      requiredSats: 0,
      percentageCompleted: 100,
    };
  }

  const nextMultiplier = satsMultipliers[nextTierIndex];

  const currentTierThreshold = nextTierIndex > 0 ? satsMultipliers[nextTierIndex - 1].sats_threshold : 0;

  const currentMultiplier = nextTierIndex > 0 ? satsMultipliers[nextTierIndex - 1].multiplier : 1;

  const requiredSats = nextMultiplier.sats_threshold - totalEarnedSats;

  const tierRange = nextMultiplier.sats_threshold - currentTierThreshold;
  const progressInTier = totalEarnedSats - currentTierThreshold;
  const percentageCompleted = Math.min(100, Math.max(0, (progressInTier / tierRange) * 100));

  return {
    currentMultiplier,
    nextMultiplier: nextMultiplier.multiplier,
    requiredSats,
    percentageCompleted: Math.round(percentageCompleted),
  };
};

export const invalidateContestQueries = () => {
  queryClient.invalidateQueries([GET_ACTIVE_CONTEST]);
  queryClient.invalidateQueries([EARN_USER_CONTEST_EARNINGS]);
  queryClient.invalidateQueries([GET_USER_CONTEST_ENTRIES]);
};
