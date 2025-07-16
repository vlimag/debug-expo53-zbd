import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { TRANSACTION_FLOWS } from '../constants/transactions';
import { PEER_PAYMENT_EXPIRE_REMINDER } from '../constants/notification';

// Types
import type { CommonCounterpartyType } from '../types/peer-payment';

// Assets
import payIcon from '../assets/images/pay-icon.png';
import lnAddrIcon from '../assets/images/ln-addr-icon.png';

// Utils
import { formatFriendlyInvoice } from './invoices';

export const getCounterpartyDetailsFromStore = ({
  description,
  peerPaymentCounterpartyId,
  recentUsers,
  entityMap,
  bolt11,
}: {
  description: string;
  peerPaymentCounterpartyId: string | null | undefined;
  recentUsers: Array<any>;
  entityMap: Record<string, any>;
  bolt11?: { invoiceRequest: string; flow: string };
}): CommonCounterpartyType => {
  const counterPartyUserId = peerPaymentCounterpartyId
    ? peerPaymentCounterpartyId
    : description && description.split('::')[1];
  const peerUser = recentUsers.find((el) => el.id === counterPartyUserId);

  if (peerUser) {
    return {
      id: peerUser.id,
      name: peerUser.username,
      image: peerUser.image,
    };
  }

  const peerEntity = entityMap[counterPartyUserId];

  if (peerEntity) {
    return {
      id: null,
      name: peerEntity.name,
      image: peerEntity.image,
      hideDomain: true,
    };
  }

  if (bolt11) {
    return {
      id: null,
      image: null,
      name:
        bolt11.flow === TRANSACTION_FLOWS.DEBIT ? formatFriendlyInvoice(bolt11.invoiceRequest) : 'Lightning Network',
      localImage: bolt11.flow === TRANSACTION_FLOWS.DEBIT ? payIcon : lnAddrIcon,
      hideDomain: true,
    };
  }
};

export const savePeerPayExpireReminderToLocalStorage = async (peerPayId: string) => {
  if (peerPayId) {
    await AsyncStorage.setItem(`${PEER_PAYMENT_EXPIRE_REMINDER}-${peerPayId}`, peerPayId);
  }
};

export const getPeerPayExpireReminderFromLocalStorage = async (peerPayId: string): Promise<string | null> =>
  await AsyncStorage.getItem(`${PEER_PAYMENT_EXPIRE_REMINDER}-${peerPayId}`);
