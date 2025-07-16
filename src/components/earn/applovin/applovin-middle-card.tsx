import React, { memo, ReactNode } from 'react';
import styled from 'styled-components/native';

// Hooks
import { useApplovin } from './useApplovin';
import { useAds } from '../../../hooks/query/useAds';

// Analytics
import { HighValueClickType, trackAppHighValueClickHelper } from '../../../analytics/mixpanel/events';

// Components
import { Button } from '../../atoms/button';

// Constants
import { colors } from '../../../theme';
import { PRIMARY_BUTTON } from '../../../constants/buttons';
import { EarnTab } from '../../../constants/earn';

// Types
import { OfferwallType } from '../../../types/earn/common';

type Props = {
  children?: ReactNode;
  onPressCallback?: () => void;
  renderProp?: (onClick: () => void) => Element;
};

const ButtonContainer = styled.View`
  flex-direction: row;
`;

export const ApplovinMiddleCard = memo((data: Props) => {
  const { onPressHandler, loadingAd, loading } = useApplovin({ ...data, inEarnCard: true });
  const { data: adsConfig } = useAds();

  const handleMiddleCardPress = () => {
    const applovinOrder = adsConfig?.earn?.find((entry) => entry.offerwall === OfferwallType.video)?.order;
    trackAppHighValueClickHelper({
      tab: EarnTab.EARN,
      feature: HighValueClickType.QuickEarn,
      order: applovinOrder,
    });
    onPressHandler();
  };

  return (
    <ButtonContainer>
      <Button
        isLoading={loadingAd || loading}
        type={PRIMARY_BUTTON}
        onPress={handleMiddleCardPress}
        wrapperStyles={{
          backgroundColor: colors.magicBlue,
          flex: 1,
          marginTop: 20,
        }}
        label={'Watch'}
        labelStyles={{ color: colors.white }}
      />
    </ButtonContainer>
  );
});
