/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import styled from 'styled-components/native';
import React, { useEffect, useState } from 'react';
import Animated, { FadeOut, FadeIn } from 'react-native-reanimated';
import { Linking, Image as RNImage } from 'react-native';

// Utils
import { colors, spacing, typo } from '../theme';

// Actions
import { setDarkTheme } from '../actions/theme';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { Button } from '../components/atoms/button';

// Constants
import { RESIZE_CONTAIN } from '../constants/image';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { STORE_APP_URL } from '../constants/app';

// Assets
import header from '../assets/images/auth/header2.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

const Wrapper = styled.View`
  justify-content: flex-start;
  margin: 0 ${spacing.base * 3}px;
`;

const InnerWrapper = styled(Animated.ScrollView)``;

const LogoWrapper = styled.View`
  align-items: center;
  margin: ${spacing.base * 4}px 0;
`;

const Description = styled.Text`
  color: white;
  text-align: center;
  line-height: 27px;
  font-size: ${typo.size.large}px;
  margin: 0px 0px 30px;
  font-family: ${typo.main.whyteRegular};
`;

const Description2 = styled.Text`
  color: white;
  text-align: center;
  font-size: ${typo.size.medium}px;
  margin: ${({ $small }) => ($small ? 16 : 0)}px 0px 30px;
  font-family: ${typo.main.whyteRegular};
`;

const Image = styled.Image`
  width: 100%;
  height: ${({ $height }) => $height}px;
`;

export const UpdateAppScreen = () => {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const [imageHeight, setImageHeight] = useState(0);

  useEffect(() => {
    dispatch(setDarkTheme());
  }, []);

  useEffect(() => {
    const getImageDimensions = () => {
      const source = RNImage.resolveAssetSource(header);
      const { width: imageWidth, height: imageHeight } = source || {};
      const calculatedHeight = (screenWidth * imageHeight) / imageWidth;
      setImageHeight(calculatedHeight);
    };

    getImageDimensions();
  }, [screenWidth]);
  return (
    <ScreenWrapperContainer bgColor={colors.dark} noBottom>
      <Wrapper showsVerticalScrollIndicator={false}>
        <LogoWrapper $height={imageHeight}>
          <Image
            maxWidth={screenWidth - spacing.base * 8}
            $height={imageHeight}
            resizeMode={RESIZE_CONTAIN}
            source={header}
          />
        </LogoWrapper>
        <InnerWrapper entering={FadeIn} exiting={FadeOut}>
          <Description>{'This version of the\nZBD App is no longer\nsupported'}</Description>
          <Description2>{'Please update your app to access\nall our exciting features'}</Description2>
          <Button
            iconRight
            icon={ICONS.EXTERNAL_LINK}
            wrapperStyles={{
              marginTop: 40,
            }}
            type={PRIMARY_BUTTON}
            gutterBottom={25}
            label="Update the ZBD App"
            onPress={() => Linking.openURL(STORE_APP_URL)}
          />
        </InnerWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
