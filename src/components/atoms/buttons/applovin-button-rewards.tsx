import React, { ReactNode } from 'react';
import { Text } from 'react-native';

// Constants
import { AdLoadState } from '../../../constants/applovin';
import { ICONS, REMIX } from '../../../constants/icons';
import { typo, colors } from '../../../theme';

// Components
import { MagicButton } from './magic-button';
import { AnimatedTouchable } from '../../animated-touchable';

// Hooks
import { useApplovin } from '../../earn/applovin/useApplovin';

type Props = {
  children?: ReactNode;
  onPressCallback?: () => void;
};

export const ApplovinButtonRewards = (data: Props) => {
  const {
    onPressHandler,
    applovinRewardButtonEnabled,
    payoutAmount,
    rewardedAdLoadState,
    loading,
    applovinAllowanceIsFetching,
  } = useApplovin(data);

  const { children } = data;

  const getRewardedButtonTitle = () => {
    return (
      <>
        <Text
          style={{
            fontFamily: typo.main.whyteBold,
          }}
        >
          +{payoutAmount.current}
        </Text>
        <Text> sats</Text>
      </>
    );
  };

  if (!applovinRewardButtonEnabled) return null;

  if (children) {
    return <AnimatedTouchable onPress={onPressHandler}>{children}</AnimatedTouchable>;
  }

  return (
    <MagicButton
      label={getRewardedButtonTitle()}
      width={115}
      onPress={onPressHandler}
      isLoading={rewardedAdLoadState === AdLoadState.loading || applovinAllowanceIsFetching || loading}
      iconName={ICONS.RMX_PLAY_FILL}
      iconType={REMIX}
      iconSize={12}
      bg={colors.yellow3}
    />
  );
};
