import { useSelector } from 'react-redux';
import { useQuery } from 'react-query';

// Selectors
import { selectAppSetting } from '../selectors/appSetting';

// Services
import { getAppsFlyerUIDPromise } from '../services/appsflyer';
import { setAppsflyerHeader } from '../services/api';

// Constants
import { GET_APPSFLYER_ID } from '../constants/queries';

// Actions
import { setAppsflyerId } from '../actions/app-setting';

// Hooks
import { useAppDispatch } from './redux';

/**
 * appsflyerId is stored in the global state, only fetched when it isn't already there.
 * pushed as a JWT header once its loaded in
 *
 * @see https://dev.appsflyer.com/hc/docs/rn_api#getappsflyeruid
 */
export const useAppsFlyerId = () => {
  const { appsflyerId } = useSelector(selectAppSetting);
  const dispatch = useAppDispatch();

  const { error, isLoading } = useQuery(
    [GET_APPSFLYER_ID],
    async () => {
      const id = appsflyerId ? appsflyerId : await getAppsFlyerUIDPromise();
      setAppsflyerHeader(id);
      dispatch(setAppsflyerId(id as string));
      return id;
    },
    {
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    }
  );

  return { appsflyerId, error, isLoading };
};
