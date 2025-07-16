import React, { useCallback, useState } from 'react';
import { RefreshControl } from 'react-native';
import { useTheme } from 'styled-components';

// Actions
import { fetchWallet } from '../actions/fetch-wallet';

// Constants
import { colors } from '../theme';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useOnboardingQuest } from '../hooks/query/useOnboardingQuest';

type Props = {
  onRefresh?: () => Promise<void>;
};

/**
 * This exists so the refresh control only shows up as refreshing when the user
 * pulls down to refresh, otherwise a layout shift may occur without the user's interaction
 * while we're fetching for example the wallet details initially and this is bad UX.
 *
 * @param onRefresh - defaults to fetching the wallet details.
 */

export const RefreshControlWrapper = ({ onRefresh, ...rest }: Props) => {
  const dispatch = useAppDispatch();
  const { refetch: refetchOnboardingQuest } = useOnboardingQuest();
  const theme = useTheme();

  const [refreshing, setRefreshing] = useState(false);

  const onRefreshDefault = useCallback(async () => {
    await dispatch(fetchWallet());
    refetchOnboardingQuest();
  }, []);

  const internalRefreshHandler = useCallback(
    async () => (onRefresh ? await onRefresh() : await onRefreshDefault()),
    [onRefresh]
  );

  const onRefreshHandler = useCallback(async () => {
    setRefreshing(true);
    try {
      await internalRefreshHandler();
    } catch (_) {
      /* empty */
    }
    setRefreshing(false);
  }, [onRefresh]);

  return (
    <RefreshControl
      {...rest}
      colors={[colors.white]}
      refreshing={refreshing}
      onRefresh={onRefreshHandler}
      tintColor={theme.colors.loaderBrand}
      progressBackgroundColor={theme.colors.loaderBrand}
    />
  );
};
