import React from 'react';
import { ImageSourcePropType } from 'react-native';
import { OfferwallType } from './earn/common';

export type SummariesData = {
  amountSats: number;
  appName: string;
};

export type QuestOffer = {
  required_to_qualify: number;
  remaining_to_qualify: number;
  bonus_amount: number;
  data?: {
    summaries: Array<SummariesData>;
  };
};

export type QuestType = {
  status: string;
  id: string;
  bonus_amount: number;
  appName?: string;
  bonusPercentage: number;
  offersData: QuestOffer;
  claim_datetime: Date;
  start_datetime: Date;
  end_datetime: Date;
  timePeriodInDays: number;
  type: string;
  questConfig: {
    app_icon?: string;
    minutes_played: number;
    payout_usd: number;
    redirect_url_ios?: string;
    redirect_url_android?: string;
  };
};

export type ArcadeQuestType = {
  bonus_amount: number;
  status: string;
  id: string;
  offersData: QuestOffer;
  start_datetime: Date;
  end_datetime: Date;
  bonusPercentage: number;
} | null;

export type ArcadeQuestConfigType = {
  timePeriodInDays: number;
  numberOfOffers: number;
  bonusPercentage: number;
};

export type ArcadeQuestHookResponse = { quest: ArcadeQuestType; config: ArcadeQuestConfigType };

export type RenderProp = React.FC<{
  renderProp: (onClick: () => void) => React.JSX.Element;
  description?: string;
  image?: ImageSourcePropType;
}>;
export type WrapperRenderProp = (onClick: () => void) => React.JSX.Element;

export type ForYouSectionProps = {
  id: string;
  order: number;
  title: string;
  type: OfferwallType;
  graphic_url: string;
  promo_start_date: string;
  promo_end_date: string;
  promo_multiplier?: number;
  promo_graphic_url?: string;
  custom_open_url?: string;
  custom_open_external?: boolean;
};

export type EarnTransactionEventCondition = {
  target: number;
  eventName: string;
};

export type OfferwallActionType = {
  type: OfferwallType;
  custom_open_url?: string;
  custom_open_external?: boolean;
};

export enum OfferwallLocationEnum {
  ForYouSection = 'For You Section',
  Arcade = 'Arcade',
  Earn = 'Earn',
  DeepLink = 'Deeplink',
  Quest = 'Quest',
  Surveys = 'Surveys',
}
