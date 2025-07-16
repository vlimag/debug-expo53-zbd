// Constants
import {
  BITREFILL_PURCHASE,
  REQUEST_DELETE,
  EARN_MORE_SATS,
  SHOW_OFFERWALL,
  CLICK_MARKETING_CARD,
} from '../../../constants/actions';

// Types
import { TrackOfferwallTab } from '../../../types/analytics';

import {
  trackBitrefillPurchase,
  trackEarnMoreSats,
  trackRequestAccountDelete,
  trackShowOfferwall,
  trackClickCard,
} from '../events';

// Store
import { store } from '../../../store';

// Constants
import { EARN_ROUTE, GAMING_ROUTE } from '../../../constants/routes';
import { isAndroid } from '../../../constants/is-platform';
import { EventProviders } from '../../../constants/analytics';

export const actionsAnalytics = {
  [BITREFILL_PURCHASE]: ({ payload: { transactionId, purchaseAmount, invoiceId } }) => {
    trackBitrefillPurchase({
      transactionId,
      purchaseAmount,
      invoiceId,
    });
  },
  [REQUEST_DELETE]: ({ payload: { walletBalanceSats } }) => {
    trackRequestAccountDelete({
      walletBalanceSats,
    });
  },
  [CLICK_MARKETING_CARD]: ({ payload: { tab, placement, order, marketingCampaign } }) => {
    trackClickCard({
      tab,
      placement,
      order,
      marketing_campaign: marketingCampaign,
    });
  },
  [SHOW_OFFERWALL]: ({ payload }) => {
    // TODO: Setup middleware to trigger to all platforms
    // we attach the tab here if the payload includes an earnCard
    let tab: undefined | string;
    if (payload?.earnCard) {
      const bottomNavRouteName = store.getState().events.bottomNavRouteName;
      if (bottomNavRouteName === GAMING_ROUTE && !isAndroid) {
        tab = TrackOfferwallTab.IOS_GAMES;
      } else if (bottomNavRouteName === EARN_ROUTE) {
        tab = isAndroid ? TrackOfferwallTab.ANDROID_EARN : TrackOfferwallTab.IOS_EARN;
      }
    }
    const eventData = {
      ...payload,
      tab,
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase],
    };
    trackShowOfferwall(eventData);
  },
  [EARN_MORE_SATS]: ({ payload: { ctaLocation } }) => {
    trackEarnMoreSats({
      ctaLocation,
    });
  },
};
