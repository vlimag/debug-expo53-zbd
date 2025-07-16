import { FEATURED_BY_ZBD_CACHE_KEY } from '../constants/cache';

export const getFeaturedByZbdCacheKey = (hubdbTable: string) => `${FEATURED_BY_ZBD_CACHE_KEY}_${hubdbTable}`;
