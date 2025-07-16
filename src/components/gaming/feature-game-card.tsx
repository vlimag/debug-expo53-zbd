import React, { memo, useState } from 'react';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

// Constants
import { spacing, typo, vars } from '../../theme';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

const TouchContainer = styled(AnimatedTouchable)`
  width: 240px;
  height: 303px;
  overflow: hidden;
  margin-right: 16px;
  position: relative;
  padding: ${spacing.base * 1.5}px;
  background-color: ${({ theme }) => theme.colors.background7};
  border-radius: 8px;
  margin-bottom: ${({ $lastItem }) => ($lastItem ? 0 : spacing.base * 2)}px;
`;

const DiscoverImage = styled(FastImage)`
  width: 100%;
  height: 245px;
  border-radius: ${vars.borderRadius}px;
`;

const InnerContainer = styled.View`
  margin-top: ${spacing.base * 1.5}px;
  justify-content: center;
  flex-direction: row;
  justify-content: space-between;
`;

const Title = styled.Text`
  font-size: 16px;
  margin-right: ${spacing.base * 2}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const AdContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  height: ${spacing.base * 2}px;
  width: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius / 2}px;
  justify-content: center;
  align-items: center;
`;

const AdLabel = styled(PrimaryLabel)`
  font-size: 6px;
`;

type Props = {
  title: string;
  goToGame: (...args: Array<any>) => any;
  imageUrl: string;
  lastItem: Boolean;
};

export const FeatureGameCard = memo(
  ({ title, goToGame, imageUrl, lastItem }: Props) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    return (
      <TouchContainer $lastItem={lastItem} activeOpacity={0.6} testID="feature-games-home-button" onPress={goToGame}>
        <DiscoverImage
          onLoad={() => setImageLoaded(true)}
          onLoadStart={() => setImageLoaded(false)}
          source={{
            uri: imageUrl,
            priority: FastImage.priority.high,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
        {!imageLoaded && (
          <SkeletonPlaceholder speed={1000}>
            <SkeletonPlaceholder.Item width="100%" height="100%" borderRadius={10} opacity={0.3} />
          </SkeletonPlaceholder>
        )}
        <InnerContainer>
          <Title>{title.substring(0, 20)}</Title>
          <AdContainer>
            <AdLabel>Ad</AdLabel>
          </AdContainer>
        </InnerContainer>
      </TouchContainer>
    );
  },
  (prevProps, nextProps) =>
    prevProps.imageUrl === nextProps.imageUrl &&
    prevProps.title === nextProps.title &&
    prevProps.lastItem === nextProps.lastItem
);
