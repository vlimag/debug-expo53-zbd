import { createSelector } from 'reselect';

export const selectDeeplink = (state) => state.deeplinking;

export const selectDeeplinkAction = createSelector(selectDeeplink, (deeplink) => deeplink.deeplinkAction);
