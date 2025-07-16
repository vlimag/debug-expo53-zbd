// Actions
import { fetchFeaturedGames, fetchAllGames } from '../actions/games';

// Constants
import {
  EARN_PROMOS_QUERY,
  POLL_STREAK,
  ADGATE_USER_OFFERS,
  MAGNETO_AD_CONFIG,
  MAGNETO_CASHOUT_CONFIG,
  ONBOARDING_QUEST_CONFIG,
  MAGNETO_USER_PREFERENCES,
  PROMPTS_QUERY,
  BANNED_VERSIONS,
  MAINTENANCE_MODE,
} from '../constants/queries';

// Utils
import { queryClient } from './react-query';

// store added as param to prevent circular dependency
export const refreshAppData = async (store) => {
  await store.dispatch(fetchFeaturedGames());
  await store.dispatch(fetchAllGames());
  queryClient.invalidateQueries([EARN_PROMOS_QUERY]);
  queryClient.invalidateQueries([POLL_STREAK]);
  queryClient.invalidateQueries([ADGATE_USER_OFFERS]);
  queryClient.invalidateQueries([MAGNETO_AD_CONFIG]);
  queryClient.invalidateQueries([BANNED_VERSIONS]);
  queryClient.invalidateQueries([MAGNETO_CASHOUT_CONFIG]);
  queryClient.invalidateQueries([MAINTENANCE_MODE]);
  queryClient.invalidateQueries([ONBOARDING_QUEST_CONFIG]);
  queryClient.invalidateQueries([MAGNETO_USER_PREFERENCES]);
  queryClient.invalidateQueries([PROMPTS_QUERY]);
};
