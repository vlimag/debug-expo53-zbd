import { FwbEnum } from '../constants/referral-code';
import { UserType } from './account/user';
import { ArcadeQuestType, QuestType } from './earn';
import { OfferwallType } from './earn/common';

export type BaseMagnetoResponse<T> = {
  data: T;
  message: string;
  success: boolean;
};

export enum EarnConfigCardTypeEnum {
  Large = 'large',
  Small = 'small',
}

export enum EarnConfigBadgeEnum {
  CommunityFavorite = 'community_favorite',
  HighestPaying = 'highest_paying',
}

export type EarnConfigType = {
  badge: EarnConfigBadgeEnum | null;
  card_graphic_url: string;
  card_icon_url: string;
  card_subtitle: string;
  card_title: string;
  card_type: EarnConfigCardTypeEnum;
  is_leaving_app: boolean;
  offerwall: OfferwallType;
  custom_open_url: string | null;
  order: number;
  id: string;
  promo_data?: EarnPromoType;
};

export type AdsConfig = {
  applovin: boolean;
  applovin_payout: number;
  banxa: boolean;
  coinbase: boolean | null;
  coinbase_bonus: boolean | null;
  coinbase_offer_url: string | null;
  daily_quest_avg_payout: number;
  gokart: boolean;
  prompt_id_verification: boolean;
  arcade: EarnConfigType[];
  earn: EarnConfigType[];
  for_you: EarnConfigType[];
  quests: EarnConfigType[];
  surveys: EarnConfigType[];
  fwb_page: FwbEnum | null;
  fwb_banner_img: string | null;
};

export type UserPreferencesResponse = {
  country?: string;
  language?: string;
  gender?: string;
  birth_year_preference?: number;
  pn_is_ann_enabled?: boolean;
  pn_is_daily_poll_enabled?: boolean;
  profile_picture_type?: string;
  zbd_user_id?: string;
  kyc_required?: boolean;
  requested_account_deletion?: boolean;
};

type ReferralData = {
  referral_code_id: string;
  invited_user_id: string;
  referral_code: string;
  created_at: string;
  user: UserType;
  id: string;
};

export type ReferredUsersResponse = {
  success?: boolean;
  count?: number;
  code?: string;
  data?: ReferralData[];
};

export type OnboardinQuestResponse = {
  success?: boolean;
  count?: number;
  code?: string;
  data?: {
    data?: {
      quests: QuestType[];
      bonus_amount: number;
    };
  };
};

export type ArcadeQuestResponse = {
  success?: boolean;
  count?: number;
  code?: string;
  data?: {
    data?: ArcadeQuestType;
  };
};

export type BannedVersionsResponse = {
  success?: boolean;
  count?: number;
  code?: string;
  data?: {
    app_version: string;
  }[];
};

type EarnPromoType = {
  offerwall: OfferwallType;
  start_date: string;
  end_date: string;
  bonus_amount: number;
  card_graphic_url: string;
  for_you_graphic_url: string;
};

export type EarnPromosResponseType = BaseMagnetoResponse<Array<EarnPromoType>>;
