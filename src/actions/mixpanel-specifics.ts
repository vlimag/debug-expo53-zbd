// UI Auxiliary Action Creators
// This action file is setup to hold analytics actions that are not page views
// eg (transactions; auth; other interactions) that have specific params / conditions
// and would make the actions / analytics files dirty if conditions are applied there.
// If thats a general event, redux is already integrated with mixpanel and
// triggering events from actions is all setup.
import {
  BITREFILL_PURCHASE,
  REQUEST_DELETE,
  SHOW_OFFERWALL,
  EARN_MORE_SATS,
  CLICK_MARKETING_CARD,
} from '../constants/actions';

type BitrefillPurchaseTypes = {
  transactionId: string;
  invoiceId: string;
  purchaseAmount: string;
};

export const bitrefillPurchaseAnalytics = ({ transactionId, purchaseAmount, invoiceId }: BitrefillPurchaseTypes) => ({
  type: BITREFILL_PURCHASE,
  payload: {
    transactionId,
    purchaseAmount,
    invoiceId,
  },
});

export const requestDeletionEvent = ({ walletBalanceSats }) => ({
  type: REQUEST_DELETE,
  payload: {
    walletBalanceSats,
  },
});

export const showOfferwall = (payload) => ({
  type: SHOW_OFFERWALL,
  payload,
});

export const earnMoreSats = ({ ctaLocation }) => ({
  type: EARN_MORE_SATS,
  payload: {
    ctaLocation,
  },
});

export const clickMarketingCard = (payload) => ({
  type: CLICK_MARKETING_CARD,
  payload,
});
