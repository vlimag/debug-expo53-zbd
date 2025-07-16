import { getUserAgent } from 'react-native-device-info';

// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';

// Constants
import { SET_REFERRAL_TWO_FOR_TWO_MODAL, SET_USER_AGENT } from '../constants/actions';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { NO_USER_AGENT } from '../constants/app';

/**
 * we don't rely on the user agent saved in the global state (on app restarts)
 * because if the user bumps their OS version we'd be using a stale user agent.
 *
 * @remarks if the action doesn't complete within X seconds we default to NO_USER_AGENT,
 * so dependent code in the app can run on a userAgent state change
 */
export const fetchUserAgent = (): ThunkAction => async (dispatch: Dispatch) => {
  const setNoUserAgent = () =>
    dispatch({
      type: SET_USER_AGENT,
      payload: {
        userAgent: NO_USER_AGENT,
      },
    });

  const timeoutId = setTimeout(() => {
    setNoUserAgent();
    /**
     * on an iOS emulator on an M2 the operation took over 500ms to run
     * so 5 seconds should cover it even on old devices
     */
  }, 5000);

  try {
    const userAgent = await getUserAgent();
    clearTimeout(timeoutId);
    dispatch({
      type: SET_USER_AGENT,
      payload: {
        userAgent,
      },
    });
  } catch (err) {
    setNoUserAgent();
    newRelicLog({
      message: 'Failed to get user agent.',
      eventName: 'app_fetch_user_agent_failed',
      error: err,
      level: NewRelicLogLevel.Error,
    });
  }
};

export const setReferralTwoForTwoModal = (data: { referralTwoForTwoModal: boolean }): Action => ({
  type: SET_REFERRAL_TWO_FOR_TWO_MODAL,
  payload: data,
});
