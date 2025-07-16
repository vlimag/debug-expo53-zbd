// Analytics
import * as events from '../../../../analytics/mixpanel/events';
import { actionsAnalytics } from '../../../../analytics/mixpanel/modules/actions';

// Store
import { store } from '../../../../store';

// Constants
import { EARN_ROUTE } from '../../../../constants/routes';
import {
  BITREFILL_PURCHASE,
  REQUEST_DELETE,
  EARN_MORE_SATS,
  SHOW_OFFERWALL,
  CLICK_MARKETING_CARD,
} from '../../../../constants/actions';
import { EventProviders } from '../../../../constants/analytics';

jest.mock('../../../../services/firebase-events');

const spyOnTrackEarnMoreSats = jest.spyOn(events, 'trackEarnMoreSats');
const spyOnTrackBitrefillPurchase = jest.spyOn(events, 'trackBitrefillPurchase');
const spyOnTrackShowOfferwall = jest.spyOn(events, 'trackShowOfferwall');
const spyOnTrackRequestAccountDelete = jest.spyOn(events, 'trackRequestAccountDelete');
const spyOnTrackClickCard = jest.spyOn(events, 'trackClickCard');

const mockLogEvent = jest.fn();

jest.mock('react-native-appsflyer', () => ({
  __esModule: true,
  default: {
    // this is bugged - in theory should be logEvent: mockLockEvent but that isn't working
    logEvent: () => {
      mockLogEvent();
    },
  },
}));

jest.mock('../../../../config/env', () => {
  const original = jest.requireActual('../../../../config/env');
  return {
    __esModule: true,
    ...original,
    isProdApp: true,
  };
});

describe('actionsAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    store.getState = jest.fn().mockReturnValue({
      events: {
        bottomNavRouteName: EARN_ROUTE,
      },
    });
  });

  it('handles BITREFILL_PURCHASE', () => {
    const payload = { transactionId: '123', purchaseAmount: 1000, invoiceId: 'abc' };
    actionsAnalytics[BITREFILL_PURCHASE]({ payload });
    expect(spyOnTrackBitrefillPurchase).toHaveBeenCalledWith(payload);
  });

  it('handles REQUEST_DELETE', () => {
    const payload = { walletBalanceSats: 5000 };
    actionsAnalytics[REQUEST_DELETE]({ payload });
    expect(spyOnTrackRequestAccountDelete).toHaveBeenCalledWith(payload);
  });

  it('handles CLICK_MARKETING_CARD', () => {
    const payload = { tab: 'home', placement: 'top', order: 1, marketingCampaign: 'campaign' };
    actionsAnalytics[CLICK_MARKETING_CARD]({ payload });
    expect(spyOnTrackClickCard).toHaveBeenCalledWith({
      tab: payload.tab,
      placement: payload.placement,
      order: payload.order,
      marketing_campaign: payload.marketingCampaign,
    });
  });

  it('handles SHOW_OFFERWALL', () => {
    const payload = {
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase],
      earnCard: true,
      tab: 'ios_earn',
    };
    actionsAnalytics[SHOW_OFFERWALL]({ payload });
    expect(spyOnTrackShowOfferwall).toHaveBeenCalledWith(payload);
  });

  it('handles EARN_MORE_SATS', () => {
    const payload = { ctaLocation: 'footer' };
    actionsAnalytics[EARN_MORE_SATS]({ payload });
    expect(spyOnTrackEarnMoreSats).toHaveBeenCalledWith(payload);
  });
});
