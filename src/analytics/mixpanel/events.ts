// Analytics
import { createEventEmitter } from './service';

// Constants
import { AUTH_ATTEMPT_EVENT, EventProviders } from '../../constants/analytics';
import { DISCOVER_COPY } from '../../constants/gaming';
import { CashoutType } from '../../constants/cash-out';
import { EarnTab } from '../../constants/earn';

// Types
import { TrackOfferwallTab, TrackOfferwallEarnCard } from '../../types/analytics';
import { EarnTransactionEventCondition } from '../../types/earn';
import { PaymentType } from '../../types/wallet/invoice';
import { OfferwallType } from '../../types/earn/common';

// The following typings should be upgraded using Enum when we're using TypeScript
export type AuthType = 'OAuth' | 'SignIn' | 'SignUp';

export type AuthMethod = 'Google' | 'Discord' | 'Apple' | 'Bitstamp' | 'Email';

export type AuthResult = 'Success' | 'Failure';

export const AUTH_METHOD_EMAIL = 'Email';

export const AUTH_GOOGLE = 'Google';

export const AUTH_DISCORD = 'Discord';

export const AUTH_APPLE = 'Apple';

export const AUTH_BITSTAMP = 'Bitstamp';

export type Extension = 'Browser Extension' | 'Streamer' | 'Discord' | 'Telegram';

export type VerifyMeLocation = 'Personal' | 'Linked Accounts';

export enum HighValueClickType {
  GamesTab = 'games_tab',
  EarnTab = 'earn_tab',

  // Home
  Poll = 'poll',
  ForYou = 'for_you',
  BitcoinZone = 'bitcoin_zone',

  // Wallet
  BuyBitcoin = 'buy_bitcoin',
  CashOut = 'cash_out_offer',
  BtcPrice = 'btc_price',

  // Earn
  QuickEarn = 'quick_earn',
  Surveys = 'surveys',
  Receipts = 'receipts',
}

export type MenuName =
  | 'ZBD Gamertag'
  | 'Gaming'
  | 'Personal'
  | 'Linked Accounts'
  | 'Privacy and Security'
  | 'Appearance'
  | 'Vouchers'
  | 'Wallet Limits'
  | 'Help and Support'
  | 'App Information';

export type GamePlayers = 'single' | 'multi';

export type GameType = 'mobile' | 'pc';

export type GameMobileOS = 'IOS' | 'Android';

export type DiscordLinkLocation = 'Menu' | 'Games' | 'ZBD';

type ArcadeQuestStatusType = 'claimed' | 'expired';

export const MarketingLocations = {
  Home: 'Home',
  Gaming: 'Gaming',
};

export const MarketingSubLocations = {
  TrendingNews: 'Trending News',
  Announcements: 'Announcements',
  Events: 'Events',
  Guides: 'Guides',
};

export const GameLocations = {
  Home: 'Home',
  Gaming: 'Gaming',
};

export const GameSubLocations = {
  DiscoverBitcoinGames: DISCOVER_COPY,
  TopMobileGames: 'Top Mobile Games',
  AllSupportedGames: 'All Supported Games',
};

export const SocialZapStep = {
  ButtonClick: 'zap_button_click',
  BubbleClick: 'zap_bubble_click',
  Confirm: 'zap_confirm',
  Complete: 'zap_complete',
  VideoPlayed: 'zap_video_played',
  VideoWatched: 'zap_video_watched',
  FailedToGetInvoice: 'zap_failed_get_invoice',
  FailledToPayInvoice: 'zap_failed_to_pay_invoice',
  FailedToLoadAd: 'zap_failed_load_video_ad',
  FailedToDisplayAd: 'zap_failed_display_video_ad',
  VideoEarnRedirect: 'zap_video_earn_redirect',
  EarnRedirect: 'zap_earn_redirect',
};

export const SocialZapType = {
  Regular: 'regular',
  Video: 'video',
};

export const ApplovinRewardAction = {
  Initiated: 'initiated',
  Failed: 'failed',
  Success: 'success',
};

export const trackClickExploreZbdUniverseDd = createEventEmitter<{
  dropdownAction: 'Open' | 'Close';
}>('app_click_explore_zbd_universe_dd');

export const trackSignIn = createEventEmitter<{
  signInMethod: AuthMethod;
  twoFactorUsed: boolean;
}>('app_sign_in');

export const trackSignInOld = createEventEmitter<{
  signInMethod: AuthMethod;
  twoFactorUsed?: boolean;
}>('sign_in');

export const trackSignUp = createEventEmitter<{
  signUpMethod: AuthMethod;
}>('app_sign_up');

export const trackSignUpOld = createEventEmitter<{
  signUpMethod: AuthMethod;
}>('sign_up');

export const trackAuthAttempt = createEventEmitter<{
  authType: AuthType;
  authMethod: AuthMethod;
  authResult: AuthResult;
  authPlatformErrorMessage?: string;
  authPlatformErrorCode?: number | string; // eg: blocked_general
  twoFactorUsed?: boolean;
  clientAction?: string;
  clientRoute?: string;
  clientCustomToast?: string;
  attemptedPlatformCall?: boolean;
  clientErrorMessage?: string;
}>(AUTH_ATTEMPT_EVENT);

export const trackSignOut = createEventEmitter<{
  sign_out_reason?: boolean;
}>('app_sign_out');

export const trackClickJoinDiscordButton = createEventEmitter<{
  discordLinkLocation: DiscordLinkLocation;
}>('app_click_join_discord_button');

export const trackClickVerifyMeButton = createEventEmitter<{
  verifyMeButtonLocation: VerifyMeLocation;
}>('app_click_verify_me_button');

export const trackClickMarketingCard = createEventEmitter<{
  cardTitle: string;
  cardSequence: number;
  marketingLocation: string;
}>('app_click_marketing_card');

export const trackClickGameCard = createEventEmitter<{
  gameTitle: string;
  gamePlayerType: GamePlayers;
  gameSequence: number;
  gamePlatform: GameType[];
  gameMobileOs: GameMobileOS[];
  gameDeveloper: string;
  gameLocation: string;
  gameSubLocation: string;
}>('app_click_game_card');

export const trackClickRateUsAppStore = createEventEmitter<{
  rateUsLocation: string;
}>('app_click_rate_us_on_app_store');

export const trackClickTopUp = createEventEmitter<{
  topUpLocation: string;
}>('app_click_top_up');

export const trackUnsupportedRegion = createEventEmitter<{
  ip_address: string;
}>('app_unsupported_region');

export const trackPageViewTopUp = createEventEmitter<{
  topUpFlow?: string;
  topUpPageviewResult: string;
}>('app_pageview_top_up');

export const trackClickNextInTopUp = createEventEmitter<{
  selectedAmount: string;
}>('app_click_next_in_top_up');

export const trackBitrefillPurchase = createEventEmitter<{
  transactionId: string;
  invoiceId: string;
  purchaseAmount: number;
}>('app_bitrefill_purchase');

export const trackConfirmBirefillPurchase = createEventEmitter<{
  confirmPurchasePageviewResult: string;
}>('app_pageview_bitrefill_confirm_purchase');

export const trackClickCashOut = createEventEmitter<{
  cashOutLocation: string;
}>('app_click_cash_out');

export const trackClickPreviewCashOut = createEventEmitter<{
  chooseAmountFlow: string;
  percentOfAvailableBalance: number;
  cashOutAmount: number;
}>('app_click_preview_cash_out');

export const trackPageViewCashOut = createEventEmitter<{
  cashOutFlow: string;
  cashOutPageviewResult: string;
}>('app_pageview_cash_out');

export const trackOnboardingProductTour = createEventEmitter<{
  confirmPurchasePageviewResult: string;
}>('app_onboarding_product_tour');

export const trackClickGiftCards = createEventEmitter<{
  giftCardCtaLocation: string;
}>('app_click_gift_cards');

export const trackChooseYourGamertagOnboarding = createEventEmitter<{
  gamertagSelectionResult: string;
}>('app_choose_your_gamertag');

export const trackConnectAppResult = createEventEmitter<{
  loginWithZbdResult: string;
  sourceApp: string;
  gameTitle: string;
}>('connect_app');

export const trackRequestAccountDelete = createEventEmitter<{
  walletBalanceSats: string;
}>('app_request_account_deletion');

export const trackToastError = createEventEmitter<{
  message: string;
  httpMessage: string;
  httpCode: number;
  httpRoute: string;
  httpMethod: string;
}>('toast_error');

export const trackToastInfo = createEventEmitter<{
  message: string;
}>('toast_info');

export const trackShowOfferwall = createEventEmitter<{
  ctaLocation: string;
  offerWall: string;
  offerAmount: string;
  surveyTime: string;
  surveyCategory: string;
  surveyId: string;
  surveyType: string;
  tab: TrackOfferwallTab;
  earnCard: TrackOfferwallEarnCard;
}>('app_click_offerwall');

export const trackEarnMoreSats = createEventEmitter<{
  ctaLocation: string;
}>('app_click_earn_more_sats');

export const trackSignUpTerms = createEventEmitter<{
  auth_method: string;
}>('app_click_sign_up_terms');

export const trackSubmitPoll = createEventEmitter<{
  question: string;
  answer: string;
  payout_amount: string;
  streak_count: number;
}>('app_daily_quest'); // not updated to poll instead of quest as requested by Ian

export const trackClickCard = createEventEmitter<{
  tab: string;
  placement: string;
  order: string;
  marketing_campaign: string;
}>('app_click_marketing_card');

export const trackEarnUnavailable = createEventEmitter<{
  reason: string;
}>('app_earn_unavailable');

export const trackEmailConfirmed = createEventEmitter<{
  zbd_user_id: string;
  visitor_id: string;
}>('app_email_confirmed');

export const trackQuestGame1 = createEventEmitter<{
  zbd_user_id: string;
  visitor_id: string;
}>('app_onboarding_quest_game_1');

export const trackQuestGame2 = createEventEmitter<{
  zbd_user_id: string;
  visitor_id: string;
}>('app_onboarding_quest_game_2');

export const trackQuestGame3 = createEventEmitter<{
  zbd_user_id: string;
  visitor_id: string;
}>('app_onboarding_quest_game_3');

export const trackQuestClaimBonus = createEventEmitter<{
  zbd_user_id: string;
  visitor_id: string;
  bonus_amount: number;
}>('app_onboarding_quest_claim_bonus');

export const trackFingerprintFailed = createEventEmitter<{
  response_message: string;
}>('fingerprint_api_failure');

export const trackReviewPrompt = createEventEmitter<{
  cta: string;
  rating?: number;
}>('app_review_prompt');

// Tracking Revenue generated from users
// Help improving quality of campaigns and user acquisition
export const trackUserNetRevenue = createEventEmitter<{
  af_revenue?: number;
  value?: number;
  af_currency?: string;
  currency?: string;
}>('app_conversion_v3');

export const trackCrashReason = createEventEmitter<{
  level: string;
  error: string | Error;
}>('app_crash_handled');

export const trackForYouImpression = createEventEmitter<{
  position_1?: string;
  position_2?: string;
  position_3?: string;
  position_4?: string;
  position_5?: string;
  is_for_you_shown: boolean;
}>('app_wallet_for_you_impression');

export const trackEarnTransaction = async (
  satsAmount: number,
  eventConditions: EarnTransactionEventCondition[]
): Promise<void> => {
  for (const condition of eventConditions) {
    if (satsAmount <= condition.target) {
      const eventEmitter = createEventEmitter<{}>(condition.eventName);
      await eventEmitter({ analyticsTargets: [EventProviders.Firebase] });
      break;
    }
  }
};

export const trackArcardeQuestStarted = createEventEmitter<{}>('app_arcade_quest_started');

export const trackAppEarnActive = createEventEmitter<{}>('app_earn_active');

type trackAppHighValueType = {
  tab: EarnTab | 'wallet';
  feature: string;
  feature_detail?: string;
  is_promo?: boolean;
  order?: number;
  badge?: string;
  earn_type?: OfferwallType;
};

const trackAppHighValueClick = createEventEmitter<trackAppHighValueType>('app_high_value_click');

export const trackAppHighValueClickHelper = (params: trackAppHighValueType) =>
  trackAppHighValueClick({
    ...params,
    analyticsTargets: [EventProviders.MixPanel, EventProviders.Firebase, EventProviders.AppsFlyer],
  });

export const trackAppCustomOfferView = createEventEmitter<{
  custom_offer_id: string;
  custom_offer_title: string;
  custom_offer_amount_sats: number;
}>('app_custom_offer_view');

export const trackAppCustomOfferPopUp = createEventEmitter<{
  custom_offer_id: string;
  custom_offer_title: string;
  custom_offer_amount_sats: number;
  pop_up_result: string;
  pop_up_type: string;
  custom_tracking_url: string;
}>('app_custom_offer_popup');

export const trackAppFirstCashOut = createEventEmitter<{
  type: PaymentType;
}>('app_first_cash_out');

export const trackAppCashOutAttempt = createEventEmitter<{
  type: PaymentType;
  cashout_method?: CashoutType;
  amount_sats: number;
  tx_result: boolean;
  tx_error_message?: string;
  tx_error_code?: string;
}>('app_transaction_attempt');

export const trackClickStartEarning = createEventEmitter<{}>('app_click_start_earning');

export const trackLaunchPlaytime = createEventEmitter<{
  playTimeResult?: boolean;
  playTimeIosUrl?: string;
  playTimeLocation?: string;
  os: string;
  destination: string;
}>('app_launch_playtime');

export const trackFailInitPlaytime = createEventEmitter<{
  playTimeLocation: string;
  errorMessage: string;
  os: string;
}>('app_fail_init_playtime');

export const trackKycStarted = createEventEmitter<{}>('app_kyc_started');

export const trackKycSubmitted = createEventEmitter<{}>('app_kyc_submitted');

// ZBD Offers tracking
export const trackOfferClick = createEventEmitter<{
  offerName: string;
  offerId: string;
  amountSats: number;
  offerLink: string;
}>('app_zbd_offer_click');

export const trackLinkSdkScreenView = createEventEmitter<{
  appId: string;
  gameIcon: string;
  gameId: string;
  gameName: string;
  rewardsUserId: string;
}>('app_show_link_sdk');

export const trackLinkSdk = createEventEmitter<{
  appId: string;
  gameIcon: string;
  gameId: string;
  gameName: string;
  rewardsUserId: string;
}>('app_link_sdk');

export const trackLinkSdkFailed = createEventEmitter<{
  appId: string;
  rewardsUserId: string;
  errorMessage: string;
}>('app_link_sdk_failed');

export const trackUserRevenue = createEventEmitter<{
  conversion_new_max_date: string;
  conversion_new_min_date: string;
  conversion_sent_max_date: string;
  conversion_count: number;
  conversion_value: number;
  af_revenue?: number;
  af_currency?: string;
  value?: number;
  currency?: string;
  $revenue?: number;
}>('app_revenue_conversion_proxy');

export const trackIsIdVerified = createEventEmitter<{}>('app_id_verfied');

export const trackOutstandingTerms = createEventEmitter<{
  jurisdiction: string;
  deadline_date: string;
}>('app_outstanding_terms');
