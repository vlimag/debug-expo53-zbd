/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled from 'styled-components/native';
import { Platform } from 'react-native';
import Intercom, { IntercomContent } from '@intercom/intercom-react-native';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { TopPadding } from '../../components/atoms/top-padding';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Button } from '../../components/atoms/button';
import { AnimatedTouchable } from '../../components/animated-touchable';

// Constants
import { RESIZE_CONTAIN } from '../../constants/image';
import { PLATFORM_IOS } from '../../constants/platform';
import { colors } from '../../theme';
import { WALLET_ROUTE } from '../../constants/routes';

// Types
import { ButtonTypes } from '../../types/components/atoms/button';

// Utils
import { navigate } from '../../router/navigation-service';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// Assets
import success from '../../assets/images/buybtc/success.png';

const Wrapper = styled.View<{ $screenHeight: number }>`
  justify-content: space-between;
  padding: 50px 25px;
  height: ${({ $screenHeight }) => $screenHeight - 70}px;
  align-items: center;
  padding-bottom: ${PLATFORM_IOS === Platform.OS ? 80 : 50}px;
`;

const Content = styled.View`
  gap: 42px;
  align-items: center;
`;

const BigTitle = styled(PrimaryLabel)`
  font-size: 28px;
  text-align: center;
`;

const SuccessImage = styled.Image`
  width: 188px;
  height: 157px;
`;

const BoldText = styled(PrimaryLabel)`
  color: ${colors.magicBlue};
  font-size: 24px;
`;

export const BuyBitcoinBanxaSuccess = () => {
  const { screenHeight } = useScreen();
  const handleLink = () => {
    Intercom.presentContent(IntercomContent.articleWithArticleId('9199246'));
  };

  return (
    <ScreenWrapperContainer>
      <TopPadding />
      <Wrapper $screenHeight={screenHeight}>
        <Content>
          <SuccessImage source={success} resizeMode={RESIZE_CONTAIN} />
          <BigTitle>You bought Bitcoin!</BigTitle>
          <AnimatedTouchable onPress={handleLink}>
            <PrimaryLabel style={{ fontSize: 16 }}>
              When will my funds arrive? <BoldText>→</BoldText>
            </PrimaryLabel>
          </AnimatedTouchable>
        </Content>
        <Button type={ButtonTypes.MAGIC_BLUE_BUTTON} label="Close" onPress={() => navigate(WALLET_ROUTE)} />
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
