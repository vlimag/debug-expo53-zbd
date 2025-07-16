import { useMutation } from 'react-query';
import { useSelector } from 'react-redux';

// Utils
import { toastError } from '../../utils/toast';

// Services
import { postBanxaOrder } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Selectors
import { selectAccountWalletId } from '../../selectors/account';

export const useBanxaOrder = (fiatValue: number) => {
  const walletId = useSelector(selectAccountWalletId);

  const {
    mutate: postOrder,
    data,
    error,
  } = useMutation(async () => {
    try {
      const response: any = await postBanxaOrder(walletId, fiatValue);
      return response?.data?.data;
    } catch (err) {
      newRelicLog({
        message: 'Error creating an banxa order',
        eventName: 'app_banxa_order_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
      toastError('Error creating an order');
    }
  });

  return { data, postOrder, error };
};
