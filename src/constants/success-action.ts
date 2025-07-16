// Success Screen Types
export const SUCCESS_TYPE_TWO_AUTH = '2fa';

export const SUCCESS_TYPE_LNURL_PAY = 'lnurl-pay';

export const SUCCESS_TYPE_BOLT11_PAYMENT = 'bolt11';

export const SUCCESS_TYPE_QR_AUTH_LOGIN = 'qrauth-login';

export const SUCCESS_TYPE_QR_OAUTH2_LOGIN = 'qroauth2-login';

export const SUCCESS_TYPE_LNURL_WITHDRAW = 'lnurl-withdraw';

export const SUCCESS_TYPE_CREATE_VOUCHER = 'create-voucher';

export const SUCCESS_TYPE_REDEEM_VOUCHER = 'redeem-voucher';

export const SUCCESS_TYPE_TOP_UP_BITSTAMP = 'top-up-bitstamp';

export const SUCCESS_TYPE_RECEIVED_PAYMENT = 'received-payment';

export const SUCCESS_TYPE_PEER_PAYMENT_SEND = 'peer-payment-send';

export const SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN = 'bots-btn-auth-login';

export const SUCCESS_TYPE_PEER_PAYMENT_REQUEST = 'peer-payment-request';

export const REPLACED_BOT_STRING = '<bot_name>';

export const SUCCESS_ACTION_MESSAGE = {
  [SUCCESS_TYPE_CREATE_VOUCHER]: {
    message: 'Voucher Created!',
  },
  [SUCCESS_TYPE_REDEEM_VOUCHER]: {
    message: 'Voucher Redeemed!',
  },
  [SUCCESS_TYPE_LNURL_PAY]: {
    message: 'Payment Sent!',
  },
  [SUCCESS_TYPE_BOLT11_PAYMENT]: {
    message: 'Payment Sent!',
  },
  [SUCCESS_TYPE_LNURL_WITHDRAW]: {
    message: 'Request Sent!',
  },
  [SUCCESS_TYPE_TWO_AUTH]: {
    message: 'Added Two-Factor Authentication!',
  },
  [SUCCESS_TYPE_TOP_UP_BITSTAMP]: {
    message: 'Topped Up from Bitstamp!',
  },
  [SUCCESS_TYPE_PEER_PAYMENT_SEND]: {
    message: 'Payment Sent!',
  },
  [SUCCESS_TYPE_PEER_PAYMENT_REQUEST]: {
    message: 'Request Sent!',
  },
  [SUCCESS_TYPE_RECEIVED_PAYMENT]: {
    message: 'Payment Received!',
  },
  [SUCCESS_TYPE_QR_AUTH_LOGIN]: {
    message: 'Successfully connected!',
  },
  [SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN]: {
    message: `Successfully connected! You may now return to ${REPLACED_BOT_STRING} to use the bot.`,
  },
  [SUCCESS_TYPE_QR_OAUTH2_LOGIN]: {
    message: "You're all set here. Continue on the pairing app!",
  },
};
