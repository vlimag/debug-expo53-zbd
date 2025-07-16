/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { useSpring, animated, config } from '@react-spring/native';
import React, { memo, useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Selectors
import { selectWalletBalance } from '../../selectors/wallet';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { AnimatedLogo } from '../atoms/animated-logo';

// Utils
import { formatMsatToSat } from '../../utils/amounts';
import { navigate } from '../../router/navigation-service';

// Constants
import { WALLET_ROUTE } from '../../constants/routes';
import { colors, typo } from '../../theme';
import { DARK_THEME } from '../../constants/themes';

// Assets
import btcLime from '../../assets/images/icons/btc-lime.png';

const ANIMATED_IMAGE_SIZE = 20;

const Wrapper = styled(AnimatedTouchable)`
  background-color: ${({ theme }) => (theme.type === DARK_THEME ? theme.colors.background7 : colors.white)};
  padding: 3.5px 13px;
  border-radius: 28px;
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
  gap: 5px;
  border: 1px solid ${({ theme }) => (theme.type === DARK_THEME ? 'transparent' : theme.colors.dark)};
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

const AnimatedContainer = styled(animated.View)`
  flex-direction: row;
  align-items: center;
  opacity: 0;
  overflow: hidden;
`;

const animatedImageStyle = {
  width: ANIMATED_IMAGE_SIZE,
  height: ANIMATED_IMAGE_SIZE,
};

export const WalletBalanceElegant = memo(() => {
  const balance = useSelector(selectWalletBalance);
  const [animateLogo, setAnimateLogo] = useState(false);
  const theme = useTheme();

  const handleWallet = useCallback(async () => {
    navigate(WALLET_ROUTE);
  }, []);

  const animatedContainerStyle = useSpring({
    from: { opacity: 0, width: 10 },
    to: {
      opacity: 1,
      width: ANIMATED_IMAGE_SIZE + 2,
    },
    config: config.slow,
    delay: 300,
    onStart: () => setAnimateLogo(false),
    onRest: () => setAnimateLogo(true),
  });

  return (
    <Wrapper onPress={handleWallet} theme={theme}>
      <AnimatedContainer style={animatedContainerStyle}>
        <AnimatedLogo
          startAnimation={animateLogo}
          assetLight={btcLime}
          assetDark={btcLime}
          assetStyle={animatedImageStyle}
        />
      </AnimatedContainer>
      <BalanceText>
        {formatMsatToSat(balance)} <Span>sats</Span>
      </BalanceText>
    </Wrapper>
  );
});
