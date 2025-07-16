import {
  CLICK_BLOG_CARD,
  CLICK_GAME_CARD,
  CLICK_JOIN_DISCORD,
  START_ID_VERIFICATION,
  CLICK_RATE_US_APP_STORE,
  CLICK_TOP_UP,
  CLICK_NEXT_IN_TOP_UP,
  CLICK_CONFIRM_BITREFILL_PURCHASE,
  CLICK_CASH_OUT,
  PAGE_VIEW_CASH_OUT,
  ONBOARDING_PRODUCT_TOUR,
  CLICK_GIFT_CARDS,
  CHOOSE_YOUR_GAMERTAG_ONBOARDING,
  CONNECT_APP_RESULT,
  CLICK_PREVIEW_CASH_OUT,
  PAGE_VIEW_TOP_UP,
} from '../../../constants/actions';
import { DiscordLinkLocation as AppDiscordLinkLocation } from '../../../types/pageview';
import { capitalize } from '../../../utils/string';
import { msatToSat } from '../../../utils/amounts';
import {
  trackClickJoinDiscordButton,
  DiscordLinkLocation as EventDiscordLinkLocation,
  trackClickGameCard,
  trackClickVerifyMeButton,
  trackClickMarketingCard,
  MarketingLocations,
  MarketingSubLocations,
  trackClickRateUsAppStore,
  trackClickTopUp,
  trackClickNextInTopUp,
  trackConfirmBirefillPurchase,
  trackClickCashOut,
  trackClickPreviewCashOut,
  trackPageViewCashOut,
  trackOnboardingProductTour,
  trackClickGiftCards,
  trackChooseYourGamertagOnboarding,
  trackConnectAppResult,
  trackPageViewTopUp,
  DiscordLinkLocation,
  GameMobileOS,
} from '../events';

export const pageviewAnalytics = {
  [CLICK_JOIN_DISCORD]: ({
    payload: { location },
  }: {
    payload: {
      location: AppDiscordLinkLocation;
    };
  }) => {
    const mapper: Record<AppDiscordLinkLocation, EventDiscordLinkLocation> = {
      Settings: 'Menu',
      Games: 'Games',
      Support: 'ZBD',
    };
    trackClickJoinDiscordButton({
      discordLinkLocation: mapper[location] ?? ('' as DiscordLinkLocation),
    });
  },
  [CLICK_GAME_CARD]: ({ payload: { card: cardData, order, location, subLocation } }) => {
    trackClickGameCard({
      gameTitle: cardData.properties['Card Title'].rich_text
        ? cardData.properties['Card Title'].rich_text[0].plain_text
        : '',
      gamePlayerType: cardData.properties.Type ? cardData.properties.Type.select.name : '',
      gameSequence: order,
      gamePlatform: cardData.properties.Platforms.multi_select?.map((item) => item.name) ?? [],
      gameMobileOs: [
        cardData.properties['IOS URL'] ? 'IOS' : '',
        cardData.properties['Android URL'] ? 'Android' : '',
      ].filter((item) => item) as GameMobileOS[],
      gameDeveloper: cardData.properties['Game Developer'] ?? cardData.created_by,
      gameLocation: location,
      gameSubLocation: subLocation,
    });
  },
  [CLICK_BLOG_CARD]: ({ payload: { card, type, order } }) => {
    trackClickMarketingCard({
      cardTitle: card.properties['Card Title'].rich_text.length
        ? card.properties['Card Title'].rich_text[0].plain_text
        : '',
      cardSequence: order,
      marketingLocation: type === 'home' ? MarketingLocations.Home : MarketingLocations.Gaming,
      marketingSubLocation: type === 'home' ? MarketingSubLocations.TrendingNews : capitalize(type),
    });
  },
  [START_ID_VERIFICATION]: ({ payload: { location } }) => {
    trackClickVerifyMeButton({
      verifyMeButtonLocation: location,
    });
  },
  [CLICK_RATE_US_APP_STORE]: ({ payload: { location } }) => {
    trackClickRateUsAppStore({
      rateUsLocation: location,
    });
  },
  [CLICK_TOP_UP]: ({ payload: { location } }) => {
    trackClickTopUp({
      topUpLocation: location,
    });
  },
  [PAGE_VIEW_TOP_UP]: ({ payload: { flow, result } }) => {
    trackPageViewTopUp({
      topUpPageviewResult: flow,
      topUpflow: result,
    });
  },
  [CLICK_NEXT_IN_TOP_UP]: ({ payload: { selectedAmount: selectedAmountInMsat } }) => {
    trackClickNextInTopUp({
      selectedAmount: msatToSat(selectedAmountInMsat),
    });
  },
  [CLICK_CONFIRM_BITREFILL_PURCHASE]: ({ payload: { result } }) => {
    trackConfirmBirefillPurchase({
      confirmPurchasePageviewResult: result,
    });
  },
  [CLICK_CASH_OUT]: ({ payload: { location } }) => {
    trackClickCashOut({
      cashOutLocation: location,
    });
  },
  [CLICK_PREVIEW_CASH_OUT]: ({ payload: { flow, amount, percentage } }) => {
    trackClickPreviewCashOut({
      chooseAmountFlow: flow,
      percentOfAvailableBalance: percentage,
      cashOutAmount: amount,
    });
  },
  [PAGE_VIEW_CASH_OUT]: ({ payload: { flow, result } }) => {
    trackPageViewCashOut({
      cashOutFlow: flow,
      cashOutPageviewResult: result,
    });
  },
  [ONBOARDING_PRODUCT_TOUR]: ({ payload: { result } }) => {
    trackOnboardingProductTour({
      confirmPurchasePageviewResult: result,
    });
  },
  [CLICK_GIFT_CARDS]: ({ payload: { location } }) => {
    trackClickGiftCards({
      giftCardCtaLocation: location,
    });
  },
  [CHOOSE_YOUR_GAMERTAG_ONBOARDING]: ({ payload: { result } }) => {
    trackChooseYourGamertagOnboarding({
      gamertagSelectionResult: result,
    });
  },
  [CONNECT_APP_RESULT]: ({ payload: { result, source, title } }) => {
    trackConnectAppResult({
      loginWithZbdResult: result,
      sourceApp: source,
      gameTitle: title,
    });
  },
};
