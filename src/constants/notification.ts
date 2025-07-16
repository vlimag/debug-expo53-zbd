// Peer Payment
export const PEER_PAYMENT_REQUEST_ACTION = 'peerPaymentRequest';

export const PEER_PAYMENT_SETTLED_ACTION = 'peerPaymentSettled';

export const PEER_PAYMENT_DECLINED_ACTION = 'peerPaymentDeclined';

export const PEER_PAYMENT_CANCELED_ACTION = 'peerPaymentCanceled';

export const PEER_PAYMENT_RECEIVED_ACTION = 'peerPaymentReceived';

export const PEER_PAYMENT_EXPIRED_ACTION = 'peerPaymentExpired';

export const PUSH_NOTIFICATIONS_STATUS = {
  DENIED: 'denied',
  GRANTED: 'granted',
  NEVER_ASK_AGAIN: 'never_ask_again',
};
// Local Storage
export const PEER_PAYMENT_EXPIRE_REMINDER = 'peerPaymentExpireReminder';

export const PROMPTED_DAILY_POLL = 'promptedDailyPoll';

// Local Notifications
export const CHANNEL_ID = 'channel-id';
// For "enable notifications" native popup
export const REQUEST_NOTIFICATIONS_DATA = {
  title: 'Notification Permission',
  message: 'Allow ZBD App to send you push notifications?',
  buttonNeutral: 'Ask Me Later',
  buttonNegative: 'Cancel',
  buttonPositive: 'OK',
};

export const OPEN_APP_NOTIFICATIONS = {
  TAB: {
    wallet: 'wallet',
    games: 'games',
    earn: 'earn',
    social: 'social',
  },
  PAGES: {
    adjoe: 'adjoe',
    bitlabs: 'bitlabs',
    dailyPoll: 'daily_poll',
    affiliate: 'affiliate',
  },
};

export const INTERCOM_LOGIN = 'intercomLoggedIn';
export const INTERCOM_IDENTIFIED_LOGIN = 'intercomIdentifiedLogIn';

export const PUSH_NOTIFICATIONS_KEY = 'pushNotificationsEnabled';

export const SESSION_COUNT_KEY = 'session_count_storage_key';
