/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Selectors
import { selectWalletBalance } from '../../selectors/wallet';

// Components
import { Icon } from '../icon';
import { AnimatedTouchable } from '../animated-touchable';

// Utils
import { formatMsatToSat } from '../../utils/amounts';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { WALLET_ROUTE } from '../../constants/routes';
import { typo } from '../../theme';

// Actions
import { navigate } from '../../router/navigation-service';

const Wrapper = styled(AnimatedTouchable)`
  background-color: ${({ theme }) => theme.colors.topBalanceBG};
  padding: 3.5px 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
`;

const BalanceText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Span = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.middle}px;
  line-height: 21px;
`;

export const WalletBalance = memo(() => {
  const balance = useSelector(selectWalletBalance);
  const theme = useTheme();

  const handleWallet = useCallback(async () => {
    navigate(WALLET_ROUTE);
  }, []);

  return (
    <Wrapper onPress={handleWallet} theme={theme}>
      <Icon
        size={18}
        style={{
          marginRight: 4,
        }}
        color={theme.colors.textPrimary}
        name={ICONS.RMX_BITCOIN}
        type={REMIX}
      />
      <BalanceText>
        {formatMsatToSat(balance)} <Span>sats</Span>
      </BalanceText>
    </Wrapper>
  );
});
