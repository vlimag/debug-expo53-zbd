export const NUM_ALLOWED_PEER_PAYMENT_RECIPIENTS = 5;
const REQUEST = 'request';
const SEND = 'send';
const PENDING = 'pending';
const SETTLED = 'settled';
const DECLINED = 'declined';
const CANCELED = 'canceled';
const EXPIRED = 'expired';
const SETTLE = 'settle';
const DECLINE = 'decline';
const CANCEL = 'cancel';

export const PEER_PAYMENT_TYPES = {
  REQUEST,
  SEND,
};

export const PEER_PAYMENT_STATUS = {
  PENDING,
  SETTLED,
  DECLINED,
  CANCELED,
  EXPIRED,
};

export const PEER_PAYMENT_UPDATE_ACTIONS = {
  SETTLE,
  DECLINE,
  CANCEL,
};
