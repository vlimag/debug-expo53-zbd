import { createSelector } from 'reselect';
import { RootState } from '../types/redux';

export const selectGames = (state: RootState) => state.games;

export const selectFeaturedGames = createSelector(selectGames, (games) => ({
  featured: games.featured,
  loading: games.featuredLoading,
  error: games.featuredError,
}));

export const selectFeaturedEarnGames = createSelector(selectGames, (games) => ({
  featured: games.featuredEarn,
  loading: games.featuredEarnLoading,
  error: games.featuredEarnError,
}));

export const selectRedirectionIsOpen = createSelector(selectGames, (games) => {
  return !!games.redirection.data;
});

export const selectRedirectionStartedAt = createSelector(
  selectGames,
  (games) => games.redirection.startedAt ?? Date.now()
);

export const selectRedirectionData = createSelector(selectGames, (games) => games.redirection.data);
