import React, { useMemo } from 'react';
import styled, { useTheme } from 'styled-components/native';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { Chart } from '../price-chart';
import { SmallCard } from '../earn/custom-offers/card';

// Constants
import { BUY_BITCOIN_ROUTE } from '../../constants/routes';
import { EarnTab } from '../../constants/earn';
import { spacing, vars } from '../../theme';

// Utils
import { navigate } from '../../router/navigation-service';
import { HighValueClickType } from '../../analytics/mixpanel/events';

// Hooks
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';

// Types
import { ChartRanges } from '../../types/btc-chart';
import { CustomOfferPlacements, CustomOfferStatuses } from '../../types/launch-data';

const BTCPriceToolWrapper = styled(AnimatedTouchable)`
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius}px;
  padding: 0 0 ${spacing.base}px;
  margin: 0 24px;
  gap: ${spacing.base}px;
`;

const ChartWrapper = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-bottom: ${spacing.base}px;
`;

export const BuyBitcoinCards = () => {
  const { customOffers } = useLaunchDataAuth();
  const theme = useTheme();
  const placements = useMemo(
    () =>
      customOffers?.data
        ?.filter?.(
          (offer) =>
            offer.placement === CustomOfferPlacements.HomeBitcoinZone && offer.status !== CustomOfferStatuses.Completed
        )
        ?.sort((a, b) => a.display_order - b.display_order),
    [customOffers]
  );

  if (!placements?.length) return null;

  return placements?.map((el, index) => (
    <SmallCard
      customWrapperStyle={{
        backgroundColor: theme.colors.background,
        marginLeft: 10,
        marginRight: 10,
        marginBottom: 10,
      }}
      key={el.title}
      offer={el}
      eventProps={{ tab: EarnTab.HOME, feature: HighValueClickType.BitcoinZone, order: index }}
    />
  ));
};

export const BitcoinZone = () => {
  return (
    <BTCPriceToolWrapper onPress={() => navigate(BUY_BITCOIN_ROUTE)}>
      <ChartWrapper>
        <Chart loading={false} thumbnail selectedRange={ChartRanges.OneDay} forcedWidth={70} />
      </ChartWrapper>
      <BuyBitcoinCards />
    </BTCPriceToolWrapper>
  );
};
