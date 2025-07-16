import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';
// Services
import { getBanxaQuote } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Utils
import { formatCommasOnly } from '../../utils/amounts';

// Selectors
import { selectAccountWalletId } from '../../selectors/account';

// Constants
import { GET_BANXA_QUOTE } from '../../constants/queries';

export const useBanxaRate = ({
  amount = 100,
  refetchEnabled = true,
}: {
  amount?: number;
  refetchEnabled?: boolean;
}) => {
  const walletId = useSelector(selectAccountWalletId);

  const fetchBanxaRate = async (currency: string = 'USD') => {
    try {
      const response: any = await getBanxaQuote(walletId, amount < 1 ? 100 : amount, currency);
      if (!response?.data) throw new Error('Invalid response');
      if (response.data.success) {
        const { btcPrice, buyLimits, btcAmount } = response.data.data;

        return {
          satsAmount: formatCommasOnly((btcAmount * 1e8).toString()),
          bitcoinPrice: btcPrice,
          minAmount: buyLimits.minDollarBuyAmount,
          maxAmount: buyLimits.maxDollarBuyAmount,
        };
      }
      throw new Error(response.data.message || 'Unknown error occurred');
    } catch (error) {
      newRelicLog({
        message: 'Error on fetching banxa bitcoin price',
        eventName: 'app_banxa_rate_error',
        level: NewRelicLogLevel.Error,
        error,
      });
      throw error;
    }
  };

  const { data, refetch, isLoading, isFetching, isRefetching } = useQuery({
    queryKey: [GET_BANXA_QUOTE],
    queryFn: () => fetchBanxaRate(),
    retry: false,
    refetchInterval: refetchEnabled ? 60 * 1000 : undefined,
  });

  return { data, refetch, isLoading: isLoading || isFetching || isRefetching };
};
