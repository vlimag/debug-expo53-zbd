import { useQuery, useQueryClient } from 'react-query';
import {
  create,
  open,
  LinkExit,
  LinkLogLevel,
  LinkSuccess,
  dismissLink,
  LinkIOSPresentationStyle,
} from 'react-native-plaid-link-sdk';
import { Platform } from 'react-native';
import { getBundleId } from 'react-native-device-info';

// Services
import { getPlaidLinkToken, postPlaidLinkAccount } from '../../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Constants
import { PLAID_LINK_TOKEN } from '../../../constants/queries';
import { PLATFORM_IOS } from '../../../constants/platform';
// Actions
import { fetchPlaidLinkedAccounts } from '../../../actions/plaid';

// Hooks
import { useAppDispatch } from '../../redux';

// Utils
import { zebe } from '../../../utils/zebe';
import { toastError } from '../../../utils/toast';

const getProps = () => {
  return Platform.OS === PLATFORM_IOS ? { redirectUrl: 'https://zbd.gg/link/plaid' } : { packageName: getBundleId() };
};

export const usePlaidCreateLinkToken = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const fetchToken = async () => {
    const props = getProps();

    try {
      const [error, response] = await zebe(getPlaidLinkToken(props));
      if (!response?.data || error) throw new Error(error?.message);
      if (response.data.success) {
        create({ token: response.data.data[0].linkToken, noLoadingState: true });
        return true;
      }
      throw new Error(response.data.message || 'Unknown error occurred');
    } catch (error) {
      newRelicLog({
        message: 'Error on attempt to get plaid token',
        eventName: 'app_plaid_token_error',
        level: NewRelicLogLevel.Error,
        error,
      });
      return false;
    }
  };

  const { data: linkTokenCreated, isLoading: createTokenIsLoading } = useQuery({
    queryKey: [PLAID_LINK_TOKEN],
    queryFn: fetchToken,
    retry: false,
    staleTime: 60 * 1000,
    cacheTime: 60 * 1000,
  });

  const openPlaid = () => {
    if (!linkTokenCreated) {
      toastError('Link token is not ready');
      return;
    }
    open({
      onSuccess: async (success: LinkSuccess) => {
        await postPlaidLinkAccount({
          publicToken: success.publicToken,
          institutionId: success.metadata.institution.id,
        });
        dispatch(fetchPlaidLinkedAccounts());
        queryClient.invalidateQueries([PLAID_LINK_TOKEN]);
      },
      onExit: (linkExit: LinkExit) => {
        newRelicLog({
          message: 'Plaid link exit',
          eventName: 'app_plaid_link_exit',
          linkExit,
        });
        dismissLink();
        queryClient.invalidateQueries([PLAID_LINK_TOKEN]);
      },
      iOSPresentationStyle: LinkIOSPresentationStyle.MODAL,
      logLevel: LinkLogLevel.ERROR,
    });
  };

  return {
    linkTokenCreated,
    createTokenIsLoading,
    openPlaid,
  };
};
