import { store } from '../../store';
import { fetchPeerPayments } from '../../actions/fetch-peer-payments';
import {
  PEER_PAYMENT_REQUEST_ACTION,
  PEER_PAYMENT_SETTLED_ACTION,
  PEER_PAYMENT_DECLINED_ACTION,
  PEER_PAYMENT_CANCELED_ACTION,
  PEER_PAYMENT_RECEIVED_ACTION,
  PEER_PAYMENT_EXPIRED_ACTION,
} from '../../constants/notification';

export const peerPaymentRequestHandler = async () => {
  await store.dispatch(fetchPeerPayments());
};

export const notificationActionHandler = (data: Record<string, any>) => {
  const { action } = data;

  if (!action) {
    return;
  }

  switch (action) {
    case PEER_PAYMENT_REQUEST_ACTION:
    case PEER_PAYMENT_SETTLED_ACTION:
    case PEER_PAYMENT_DECLINED_ACTION:
    case PEER_PAYMENT_CANCELED_ACTION:
    case PEER_PAYMENT_RECEIVED_ACTION:
    case PEER_PAYMENT_EXPIRED_ACTION:
      return peerPaymentRequestHandler();

    default:
      return null;
  }
};

export const localNotificationActionHandler = (data: Record<string, any>) => {
  const { action } = data;

  if (!action) {
    return;
  }

  switch (action) {
    case PEER_PAYMENT_REQUEST_ACTION:
    case PEER_PAYMENT_SETTLED_ACTION:
    case PEER_PAYMENT_DECLINED_ACTION:
    case PEER_PAYMENT_CANCELED_ACTION:
    case PEER_PAYMENT_RECEIVED_ACTION:
    case PEER_PAYMENT_EXPIRED_ACTION:
      return peerPaymentRequestHandler();

    default:
      return null;
  }
};

export const handleLocalOpenNotification: (payload: Record<string, any>) => void = (payload = {}) => {
  const { data } = payload;
  if (data && data.action) localNotificationActionHandler(data);
};
