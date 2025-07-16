import { LOGOUT, SEEN_SYSTEM_NOTIFICATIONS } from '../constants/actions';
import type { Action } from '../types/redux';
import type { SystemNotificationRootType } from '../types/system-notification';

export const initialState: SystemNotificationRootType = {
  data: {},
  error: {},
  hasSeen: false,
  isFetching: false,
};

export const systemNotificationsReducer = (
  state: SystemNotificationRootType = initialState,
  action: Action
): SystemNotificationRootType => {
  switch (action.type) {
    case SEEN_SYSTEM_NOTIFICATIONS:
      return { ...state, hasSeen: true };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
