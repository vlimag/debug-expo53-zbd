/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { memo } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../icon';

// Utils
import { findToFixedValue, formatMsatToSat } from '../../utils/amounts';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { typo, spacing } from '../../theme';

// Redux
import { selectTheme } from '../../selectors/theme';
import { selectCurrencyCode, selectCurrencySymbol } from '../../selectors/currency';

const CardSatsWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const CardSatsAmountLabel = styled.Text`
  margin: 0 ${spacing.base / 2}px;
  font-size: ${typo.size.medium3}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CardSatsLabel = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CardFiatWrapper = styled.View`
  flex-direction: row;
`;

const CardFiatValue = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.neutralText};
`;

const CardFiatCode = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.neutralText};
`;

export const ValuesComp = memo(
  ({
    innerFiat,
    fiatValue,
    selectedValue,
    iconSize,
  }: {
    innerFiat?: number;
    fiatValue?: number | String;
    selectedValue?: number;
    iconSize?: number;
  }) => {
    const value = innerFiat || fiatValue;
    const theme = useSelector(selectTheme);
    const fiatSymbol = useSelector(selectCurrencySymbol);
    const fiatCode = useSelector(selectCurrencyCode);
    const toFixed = findToFixedValue(value as string);
    return (
      <>
        <CardSatsWrapper>
          <Icon name={ICONS.RMX_BITCOIN} type={REMIX} size={iconSize || 14} color={theme.colors.neutralText} />
          <CardSatsAmountLabel>{formatMsatToSat(selectedValue)}</CardSatsAmountLabel>
          <CardSatsLabel>sats</CardSatsLabel>
        </CardSatsWrapper>
        <CardFiatWrapper>
          <CardFiatValue>{`${fiatSymbol}${Number(value)?.toFixed(toFixed)} `}</CardFiatValue>
          <CardFiatCode>{fiatCode}</CardFiatCode>
        </CardFiatWrapper>
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.selectedValue === nextProps.selectedValue &&
      prevProps.fiatValue === nextProps.fiatValue &&
      prevProps.innerFiat === nextProps.innerFiat
    );
  }
);
