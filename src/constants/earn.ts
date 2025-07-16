// Type
import { OfferWall } from '../types/earn/common';
import { EarnTransactionEventCondition } from '../types/earn';

export const BITLABS_TYPE: OfferWall = 'bitlabs';
export const CPX_TYPE: OfferWall = 'cpx';
export const ADJOE_TYPE: OfferWall = 'adjoe';
export const ADJOE_NON_GAMING_TYPE: OfferWall = 'adjoe_apps';
export const POLL_TYPE: OfferWall = 'poll';
export const TAP_TYPE: OfferWall = 'tap';
export const ADGATE_TYPE: OfferWall = 'adgate';
export const SURVEYS_TYPE: OfferWall = 'surveys';
export const VIDEO_TYPE: OfferWall = 'video';
export const RECEIPTS_TYPE: OfferWall = 'bitlabs_magic_receipts';
export const FWB_TYPE: OfferWall = 'fwb'; // Friends with benefits
export const PLAYTIME_QUEST_TYPE: OfferWall = 'playtime_quest';
export const FOR_YOU_CUSTOM_TYPE = 'custom';
export const FOR_YOU_CUSTOM_EVERFLOW_TYPE: OfferWall = 'custom_everflow';
export const REVU_TYPE: OfferWall = 'revu';
export const TYR_TYPE: OfferWall = 'tyr';
export const MAF_TYPE: OfferWall = 'maf';
export const ZBD_OFFERS_TYPE: OfferWall = 'zbd_offers';
export const ZBD_ARCADE_TYPE: OfferWall = 'zbd_arcade';
export const PRIME_TYPE: OfferWall = 'prime';
export const ADGEM_TYPE: OfferWall = 'adgem';
export enum EarnTab {
  EARN = 'earn',
  GAMES = 'games',
  QUESTS = 'quests',
  HOME = 'home',
}

export enum EarnConfigCategoryEnum {
  ARCADE = 'arcade',
  QUESTS = 'quests',
  SURVEYS = 'surveys',
  EARN = 'earn',
  FOR_YOU = 'for_you',
}

export const TIMER_DISPLAY_RETRY_CTA = 15 * 1000;

export const TIMER_FETCH_ESSENTIAL_DATA = 4 * 1000;

export const TIMER_FETCH_NON_ESSENTIAL_DATA = 8 * 1000;

export const TIMER_HANDLE_DEEP_LINKING = 2 * 1000;

export const TIMER_SET_EARN_LOADED = 1.2 * 1000;

export const HIDDEN_ONBOARDING_QUEST_KEY = 'hiddenOnboardingQuestKey';

export const FINGERPRINT_TRIES_HISTORY = 'fingerprintTriesHistory';

export const TAP_RESEARCH_CTA_TITLE = 'TapResearch';

export const SURVEYS_CTA_TITLE = 'More Surveys';

export const EARN_COUNTERPARTY_IDS = [
  '48a80a08-5176-4976-8942-7d9b984c8f97',
  'f22612a7-1f3f-4fa5-9bdb-c4d885f12b52',
  '0258d8bc-316e-4369-ac8e-d44b191ded31',
  '9019c28f-1bff-4c14-b448-49196cee58a5',
  'f1586184-4657-44aa-9f6b-1d84557e5f91',
  '361d15c2-bd98-40df-9365-4cde3e83bdd8',
];

export const earnTransactionsEventConditions: EarnTransactionEventCondition[] = [
  { target: 100, eventName: 'earn_transaction_0_to_100' },
  { target: 500, eventName: 'earn_transaction_101_to_500' },
  { target: 1000, eventName: 'earn_transaction_501_to_1000' },
  { target: 2000, eventName: 'earn_transaction_1001_to_2000' },
  { target: 4000, eventName: 'earn_transaction_2001_to_4000' },
  { target: 8000, eventName: 'earn_transaction_4001_to_8000' },
  { target: 12000, eventName: 'earn_transaction_8001_to_12000' },
  { target: 16000, eventName: 'earn_transaction_12001_to_16000' },
  { target: 20000, eventName: 'earn_transaction_16001_to_20000' },
  { target: Infinity, eventName: 'earn_transaction_above_20000' },
];
