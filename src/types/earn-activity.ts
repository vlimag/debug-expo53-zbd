import { BaseMagnetoResponse } from './api';
// Constants
import { OffersActivityStatusEnum } from '../constants/offers-activity';

// Types
import { OfferwallType } from './earn/common';

export type EarnActivityTransaction = {
  amount: string;
  completedAt: string;
  title: string;
  status: OffersActivityStatusEnum;
  description: string;
  id: string;
  offerwall: OfferwallType;
  payableFrom: string;
  reason: string | null;
  payoutData: {
    zbdTxId: string | null;
    zbdTxSettledAt: string | null;
  } | null;
};

export type EarnActivityResponse = {
  items: EarnActivityTransaction[];
  page: number;
};

export type EarnPendingEarningsResponse = number;

export type EarnContestEarningsType = BaseMagnetoResponse<number>;
