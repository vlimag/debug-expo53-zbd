import React from 'react';
import styled from 'styled-components/native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { colors, spacing } from '../../../theme';
import { SKELETON_CARD_WRAPPER_ID } from '../../../constants/tests';

// Hooks
import { useScreen } from '../../../hooks/useScreen';

const SkeletonOutterWrapper = styled.View<{ $marginTop: number; $gap: number }>`
  margin-top: ${({ $marginTop }) => $marginTop || 0}px;
  gap: ${({ $gap }) => $gap || 0}px;
`;

const PlaceholderWrapper = styled(Animated.View)<{ $width: number; $height: number }>`
  border-radius: 12px;
  width: ${({ $width }) => $width}px;
  height: ${({ $height }) => $height}px;
  margin-left: ${spacing.base * 3}px;
`;

export const Skeleton = ({
  amount = 1,
  marginTop = 0,
  gap = spacing.base * 2,
  width,
  height = 100,
}: {
  amount: number;
  marginTop?: number;
  gap?: number;
  width?: number;
  height?: number;
}) => {
  const { screenWidth } = useScreen();
  const defaultWidth = width || screenWidth - spacing.base * 6;

  return (
    <SkeletonOutterWrapper $marginTop={marginTop} $gap={gap} testID={SKELETON_CARD_WRAPPER_ID}>
      {Array.from({ length: amount }).map((_, index) => (
        <PlaceholderWrapper
          key={index}
          entering={FadeIn}
          exiting={FadeOut.duration(1000)}
          $width={defaultWidth}
          $height={height}
        >
          <SkeletonPlaceholder speed={1000} backgroundColor={colors.gray}>
            <SkeletonPlaceholder.Item width="100%" height="100%" borderRadius={10} opacity={0.3} />
          </SkeletonPlaceholder>
        </PlaceholderWrapper>
      ))}
    </SkeletonOutterWrapper>
  );
};
