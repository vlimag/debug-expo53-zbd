import { BaseMagnetoResponse } from '../api';

export type ProcessedOffersType = {
  id: string;
  reward: number;
  name: string;
  title: string;
  description: string;
  imgSrc: string;
  href: string;
  categoryName: string;
  isOwnOffer: boolean;
};

export type EventItem = {
  reward: number;
  rewardStatus?: string | null;
  isUserCompleted?: boolean;
};

export type ZbdOfferType = {
  id: string;
  name: string;
  creativeFileUrl?: string;
  headline?: string;
  shortDescription?: string;
  reward?: number;
  events?: EventItem[];
  isUserCompleted?: boolean;
  deadlineDays?: number;
};

export type AppOfferType = {
  id: string;
  title: string;
  reward: number;
  description: string;
  imgSrc: string;
  href: string;
  categoryName: string;
  isOwnOffer: boolean;
  name: string;
};

export type OnOfferClickType = (data: { offer: ZbdOfferType }) => void;

export type AppOffersResponseType = {
  data: {
    offers: ProcessedOffersType[];
    currentPage: number;
    totalPages: number;
    pageSize: number;
    hotOffers: ProcessedOffersType[];
    sessionId?: string;
    offerLink?: string;
    offerDetails?: any;
    viewId?: string;
  };
  success: boolean;
  pageSize?: number;
};

export enum OffersOrderByEnum {
  Reward = 'reward',
  Name = 'name',
  OfferType = 'offerType',
}

export enum AppSortOptions {
  HighestReward = 'Highest reward',
  LowestReward = 'Lowest reward',
}

export type MagnetoZbdOfferCategoryType = {
  id: string;
  name: string;
  order: number;
};

export type MagnetoEarnContestEarningsType = BaseMagnetoResponse<number>;

export type MagnetoZbdActiveContestType = BaseMagnetoResponse<{
  id: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
  total_prize_usd: number;
  title: string;
  banner: string;
  description_line_one: string;
  description_line_two: string;
  daily_payout_sats: number;
  next_draw_date: string | null;
}>;

export type MagnetoZbdUserContestEntriesType = BaseMagnetoResponse<{
  can_check_in: boolean;
  next_check_in: string;
  entries: number;
}>;

export type MagnetoZbdContestSatsMultiplierType = BaseMagnetoResponse<
  {
    sats_threshold: number;
    multiplier: number;
  }[]
>;

export enum QuestsTabEnum {
  Offers = 'offers',
  UserOffers = 'userOffers',
}

export enum GoKartOfferRewardStatus {
  Success = 'Success',
  InProgress = 'InProgress',
  Paid = 'Paid',
  Rejected = 'Rejected',
  Pending = 'Pending',
}

export type GoKartOfferEventType = {
  rewardStatus: GoKartOfferRewardStatus | null;
  deadlineExpiresAt: string | null;
  isUserCompleted: boolean;
  userCompletedAt: string | null;
  offerEventId: string;
  name: string;
  sequenceNumber: number;
  reward: number;
  rewardPendingDays: number;
  deadlineDays: number | null;
  paymentStatus: string | null;
  minTimeFromPreviousEvent: string | null;
  paidAt: string | null;
  rejectionReason: string | null;
};

export type AppUserOfferType = {
  id: string;
  title: string;
  reward: number;
  description: string;
  imgSrc: string;
  href: string;
  deadline: string;
  events: Array<GoKartOfferEventType>;
  createdAt: string;
  isUserCompleted: boolean;
};

export enum UserOffersCategoriesEnum {
  Completed = 'Completed',
  All = 'All Categories',
  InProgress = 'In Progress',
}

export enum UserOffersSortEnum {
  AllQuests = 'All quests',
  HighestReward = 'Highest reward',
  LowestReward = 'Lowest reward',
  Oldest = 'Oldest',
  Newest = 'Newest',
}

export enum UserActivityFiltersEnum {
  All = 'All',
  Approved = 'Approved',
  Pending = 'Pending',
  Rejected = 'Rejected',
}

export enum OfferCategory {
  AllCategories = 'All Categories',
  Games = 'Games',
  Crypto = 'Crypto',
  Finance = 'Finance',
  MobileApps = 'Mobile Apps',
  Purchase = 'Purchase',
  Free = 'Free',
  Subscriptions = 'Subscriptions',
}
