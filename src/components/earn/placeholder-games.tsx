import React from 'react';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { Platform } from 'react-native';
import styled from 'styled-components/native';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// Constants
import { spacing } from '../../theme/spacing';
import { PLATFORM_IOS } from '../../constants/platform';

// Components
import { AnimatedTouchable } from '../animated-touchable';

const GamesWrapper = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  margin-top: ${spacing.base * 3}px;
  margin-bottom: ${Platform.OS === PLATFORM_IOS ? 4 : 0}px;
  justify-content: center;
  gap: ${spacing.base * 2}px;
`;

type Props = {
  images: Array<Source>;
  onPress: () => void;
};

export const PlaceholderGames = ({ images, onPress }: Props) => {
  const { screenWidth } = useScreen();

  return (
    <>
      <GamesWrapper>
        {images.map((src, index) => (
          <AnimatedTouchable key={index} onPress={onPress}>
            <FastImage
              source={src}
              style={{
                width: screenWidth / 3 - spacing.base * 6,
                height: screenWidth / 3 - spacing.base * 6,
                borderRadius: 8,
              }}
            />
          </AnimatedTouchable>
        ))}
      </GamesWrapper>
    </>
  );
};
