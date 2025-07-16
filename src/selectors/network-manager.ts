import { RootState } from '../types/redux';

export const selectIsLoadingNetwork = (state: RootState) => state.networkManager.loading && state.account.data.id;
export const selectHasInternet = (state: RootState) => state.networkManager.hasInternet;
