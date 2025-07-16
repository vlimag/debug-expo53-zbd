import { CUSTOM_OFFERS_LAUNCH_DATA_SEEN } from '../constants/cache';
import CacheService from '../services/cache';

export const getShouldShowCustomOffersModal = async () =>
  await CacheService.isOlderThanDays(CUSTOM_OFFERS_LAUNCH_DATA_SEEN, 2);

export const setLaunchCustomOffersModalSeen = async () =>
  await CacheService.setValue(CUSTOM_OFFERS_LAUNCH_DATA_SEEN, true);
