import React, { memo } from 'react';
import styled from 'styled-components/native';

// Hooks
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { Chart } from '../price-chart';

// Constants
import { BUY_BITCOIN_ROUTE } from '../../constants/routes';
import { spacing, vars } from '../../theme';
import { WALLET } from '../../constants/app';

// Utils
import { navigate } from '../../router/navigation-service';

// Types
import { ChartRanges } from '../../types/btc-chart';

// Analytics
import { HighValueClickType, trackAppHighValueClickHelper } from '../../analytics/mixpanel/events';

const BTCPriceToolWrapper = styled(AnimatedTouchable)`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius}px;
  justify-content: space-between;
  align-items: center;
  padding: 0 0 ${spacing.base * 2}px;
`;

export const BtcPriceComp = memo(() => {
  const { customOffers } = useLaunchDataAuth();

  const handlePress = () => {
    trackAppHighValueClickHelper({
      tab: WALLET,
      feature: HighValueClickType.BtcPrice,
    });
    return navigate(BUY_BITCOIN_ROUTE);
  };

  return customOffers?.data?.length ? (
    <BTCPriceToolWrapper onPress={handlePress}>
      <Chart loading={false} thumbnail selectedRange={ChartRanges.OneDay} forcedWidth={70} />
    </BTCPriceToolWrapper>
  ) : null;
});
