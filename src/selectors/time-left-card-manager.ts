import { RootState } from '../types/redux';

export const selectTimeLeftCardManagerIds = (state: RootState) => state.timeLeftCardManager.cardIds;
