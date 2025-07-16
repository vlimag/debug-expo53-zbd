/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import styled from 'styled-components/native';
import RNRestart from 'react-native-restart';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Button } from '../atoms/button';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { typo, spacing } from '../../theme';
import { PRIMARY_BUTTON } from '../../constants/buttons';

// Assets
import negativeImg from '../../assets/images/negative.png';

const Container = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${spacing.base * 4}px;
`;

const MessageWrapper = styled(Animated.View)`
  align-items: center;
  margin-bottom: ${spacing.base * 3}px;
`;

const ErrorImage = styled(FastImage)`
  width: 60px;
  height: 60px;
  margin-bottom: ${spacing.base * 3}px;
`;

const ErrorMessage = styled(PrimaryLabel)`
  text-align: center;
  margin-bottom: ${spacing.base}px;
  font-size: ${typo.size.medium2}px;
`;

const ErrorDescription = styled(PrimaryLabel)`
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

export const CrashView = () => {
  return (
    <Container>
      <MessageWrapper entering={FadeInDown.duration(500)} exiting={FadeOut.duration(500)}>
        <ErrorImage source={negativeImg} resizeMode={FastImage.resizeMode.contain} />
        <ErrorMessage>Oops! Something went wrong</ErrorMessage>
        <ErrorDescription>
          {'We encountered an unexpected issue.\nPlease restart the app to continue.'}
        </ErrorDescription>
      </MessageWrapper>
      <Button label="Restart App" type={PRIMARY_BUTTON} onPress={RNRestart.Restart} />
    </Container>
  );
};
