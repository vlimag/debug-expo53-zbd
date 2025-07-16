/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import styled, { useTheme } from 'styled-components/native';

// Components
import { PrimaryLabel } from './atoms/styled-atoms/styled';
import { Icon } from './icon';

// Constants
import { LIGHT_THEME } from '../constants/themes';
import { colors, typo } from '../theme';
import { ICONS, REMIX } from '../constants/icons';

// Utils
import { formatFiat } from '../utils/amounts';

const BigTitle = styled(PrimaryLabel)`
  font-size: 27px;
  text-align: center;
`;

const ConfirmationBody = styled.View`
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.lightGray2 : colors.darkishGray)};
  padding: 24px 25px 20px 25px;
  border-radius: 8px;
  gap: 26px;
  margin-top: 27px;
  margin-bottom: 6px;
`;

const BitcoinBanxaRate = styled.View`
  flex-flow: row;
  width: 100%;
  justify-content: flex-start;
  gap: 24px;
`;

const RateLabelWrapper = styled.View`
  width: 50%;
  justify-content: center;
  align-items: center;
  flex-flow: row;
  gap: 3px;
`;

const OrderValues = styled.View`
  gap: 5px;
`;

const OrderValueWrapper = styled.View`
  flex-flow: row;
  gap: 4px;
  align-items: center;
  justify-content: center;
`;

const RefreshNote = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.secondaryText};
  text-align: center;
  font-size: 12px;
`;

const EstimatedBitcoinPrice = styled(PrimaryLabel)`
  font-family: ${typo.main.semiBold};
`;

const refreshInterval = 15;

interface ConfirmationProps {
  refetch: () => void;
  fiatValue: number;
  satsValue: number;
  btcPrice: number;
}

export const Confirmation = ({ refetch, fiatValue, satsValue, btcPrice }: ConfirmationProps) => {
  const [seconds, setSeconds] = useState(refreshInterval);
  const theme = useTheme();

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((seconds) => {
        if (seconds > 0) {
          return seconds - 1;
        }
        refetch();
        return refreshInterval;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View>
      <BigTitle>Confirm Details</BigTitle>
      <ConfirmationBody>
        <OrderValues>
          <OrderValueWrapper>
            <PrimaryLabel style={{ fontSize: 24 }}>{`$${fiatValue}`}</PrimaryLabel>
          </OrderValueWrapper>
          <OrderValueWrapper>
            <Icon size={16} color={theme.colors.secondaryText} name={ICONS.RMX_BITCOIN} type={REMIX} />
            <PrimaryLabel style={{ color: theme.colors.secondaryText }}>{`${satsValue} sats`}</PrimaryLabel>
          </OrderValueWrapper>
        </OrderValues>
        <BitcoinBanxaRate>
          <RateLabelWrapper>
            <EstimatedBitcoinPrice>Est. Bitcoin price</EstimatedBitcoinPrice>
          </RateLabelWrapper>
          <PrimaryLabel>{formatFiat(btcPrice)}</PrimaryLabel>
        </BitcoinBanxaRate>
      </ConfirmationBody>
      <RefreshNote>Quote Refreshes in {seconds} seconds</RefreshNote>
    </View>
  );
};
