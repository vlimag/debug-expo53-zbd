/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled, { useTheme } from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';

// Hooks
import { useLightningAddressLink } from '../hooks/query/lnurl/useLightningAddressLink';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Utils
import { navigate } from '../router/navigation-service';

// Components
import { Button } from '../components/atoms/button';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Selectors
import { selectUserLNAddress } from '../selectors/account';
import { selectWalletStateConfig } from '../selectors/wallet';

// Constants
import { typo, spacing } from '../theme';
import { WALLET_ROUTE } from '../constants/routes';
import { DARK_THEME } from '../constants/themes';
import { RESTRICTED_FEATURES } from '../constants/compliance';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

// Assets
import lightningStroke from '../assets/images/lightning-stroke.png';
import lightning from '../assets/images/lightning.png';
import lnWarning from '../assets/images/ln-warning.png';

const Wrapper = styled(Animated.View)`
  flex: 1;
  padding: 0px 30px 70px 30px;
  justify-content: space-between;
`;

const Header = styled(PrimaryLabel)`
  font-size: ${typo.size.large2}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  letter-spacing: 1px;
  text-align: center;
  line-height: 36px;
  margin: ${spacing.base * 2}px 0 0;
`;

const ButtonsWrapper = styled.View`
  justify-content: space-between;
  flex-flow: column;
  width: 100%;
  gap: 12px;
`;

const LNAddrContainer = styled(Animated.View)`
  height: 34px;
  width: 100%;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  border-radius: 56px;
  gap: 4px;
`;

const LNAddrText = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.regular};
  max-width: 80%;
`;

const TopImageWrapper = styled.View`
  justify-content: center;
  align-items: center;
  margin-bottom: ${spacing.base * 3}px;
`;

export const LinkLNAddressScreen = ({ route }: { route: Record<string, any> }) => {
  useAndroidBackButton();
  const theme = useTheme();
  const lnAddr = useSelector(selectUserLNAddress);
  const { params } = route;
  const { data } = params || {};
  const { mutate, isLoading } = useLightningAddressLink();
  const complianceConfig = useSelector(selectWalletStateConfig);

  if (!complianceConfig[RESTRICTED_FEATURES.LNURL_LINK]) {
    navigate(WALLET_ROUTE);
  }

  return (
    <ScreenWrapperContainer>
      <TopPadding />
      <Wrapper entering={FadeInDown}>
        <View>
          <TopImageWrapper>
            <FastImage
              style={{
                width: 127,
                height: 121,
              }}
              source={lnWarning}
            />
          </TopImageWrapper>
          <Header>{`Can we share your lightning address with ${data?.serviceName}?`}</Header>
          <LNAddrContainer>
            <FastImage
              style={{
                width: 13,
                height: 17,
              }}
              source={theme.type === DARK_THEME ? lightning : lightningStroke}
            />
            <LNAddrText numberOfLines={1}>{lnAddr}</LNAddrText>
          </LNAddrContainer>
        </View>
        <ButtonsWrapper>
          <Button
            type={ButtonTypes.MAGIC_BLUE_BUTTON}
            label="Share"
            onPress={() => mutate({ callback: data?.callback, k1: data?.k1, redirect: data?.redirect, lnAddr })}
            isLoading={isLoading}
            isDisabled={!data}
          />
          <Button
            type={ButtonTypes.SECONDARY_TRANSPARENT_BUTTON}
            label="Cancel"
            onPress={() => navigate(WALLET_ROUTE)}
          />
        </ButtonsWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
