// UI Auxiliary Action Creators
import {
  CLICK_EXPLORE_GAMES,
  CLICK_GAME_CARD,
  CLICK_BLOG_CARD,
  CLICK_SETTINGS_MENU_ITEM,
  CLICK_MY_QR_CODE,
  GO_TO_PAYMENTS,
  CLICK_PAYMENT_REQUEST,
  GO_TO_TRANSACTION_DETAILS,
  CLICK_PASTE_INVOICE,
  PAGEVIEW_QR_AUTH_PAGE,
  GO_TO_PEER_PAYMENT_SEND_SUCCESS_ROUTE,
  GO_TO_PEER_PAYMENT_REQUEST_SUCCESS_ROUTE,
} from '../constants/actions';

export const clickGameCard = (card, order, location, subLocation) => ({
  type: CLICK_GAME_CARD,
  payload: {
    card,
    order,
    location,
    subLocation,
  },
});

export const clickExploreGames = () => ({
  type: CLICK_EXPLORE_GAMES,
  payload: {},
});

export const clickSettingsMenuItem = (item) => ({
  type: CLICK_SETTINGS_MENU_ITEM,
  payload: {
    item,
  },
});

export const clickBlogCard = (card, type, order) => ({
  type: CLICK_BLOG_CARD,
  payload: {
    card,
    type,
    order,
  },
});

export const goToPayments = () => ({
  type: GO_TO_PAYMENTS,
  payload: {},
});

export const clickMyQRCode = () => ({
  type: CLICK_MY_QR_CODE,
  payload: {},
});

export const clickPaymentRequest = () => ({
  type: CLICK_PAYMENT_REQUEST,
  payload: {},
});

export const goToTransactionDetails = (transaction) => ({
  type: GO_TO_TRANSACTION_DETAILS,
  payload: {
    transaction,
  },
});

export const clickPasteInvoice = () => ({
  type: CLICK_PASTE_INVOICE,
  payload: {},
});

export const pageviewQrAuthPage = (params) => ({
  type: PAGEVIEW_QR_AUTH_PAGE,
  payload: {
    params,
  },
});

export const goToPeerPaymentSendSuccessRoute = () => ({
  type: GO_TO_PEER_PAYMENT_SEND_SUCCESS_ROUTE,
  payload: {},
});

export const goToPeerPaymentRequestSuccessRoute = () => ({
  type: GO_TO_PEER_PAYMENT_REQUEST_SUCCESS_ROUTE,
  payload: {},
});
