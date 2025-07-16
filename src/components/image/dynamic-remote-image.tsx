import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Image, StyleProp, ViewStyle, View, DimensionValue, ImageStyle } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import styled from 'styled-components/native';

// Constants
import { colors, vars } from '../../theme';
import { RESIZE_CONTAIN } from '../../constants/image';

// Utils
import { isString } from '../../utils/type';

interface RemoteImageProps {
  imageUrl: string;
  width?: DimensionValue;
  style?: ViewStyle;
}

const PlaceholderWrapper = styled(Animated.View)<{ $width: number; $height: number }>`
  border-radius: 12px;
  width: ${({ $width }) => $width}px;
  height: ${({ $height }) => $height}px;
`;

export const AutoResizeRemoteImage = memo(({ imageUrl, width = '100%', style = {} }: RemoteImageProps) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [parentWidth, setParentWidth] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Image.getSize(imageUrl, (width, height) => {
      setImageSize({ width, height });
    });
  }, [imageUrl]);

  const dynamicHeight = useMemo(
    () => (parentWidth > 0 ? (imageSize.height / imageSize.width) * parentWidth : 0),
    [parentWidth, imageSize]
  );
  const resolvedWidth = useMemo(
    () => (isString(width) && width.includes('%') ? (parseFloat(width) / 100) * parentWidth : width),
    [width, parentWidth]
  );

  const imageStyle: StyleProp<ImageStyle> = useMemo(
    () => ({
      width: resolvedWidth as DimensionValue,
      height: dynamicHeight || 0,
      borderRadius: vars.borderRadius,
    }),
    [resolvedWidth, dynamicHeight]
  );

  const source = useMemo(() => ({ uri: imageUrl }), [imageUrl]);

  const handleLayout = useCallback((event) => {
    const { width } = event.nativeEvent.layout;
    setParentWidth(width);
  }, []);

  const handleLoadEnd = useCallback(() => setIsLoading(false), []);

  const MemoizedImg = useCallback(
    // @ts-ignore
    () => <FastImage source={source} style={imageStyle} resizeMode={RESIZE_CONTAIN} onLoadEnd={handleLoadEnd} />,
    [imageStyle, handleLoadEnd]
  );

  return (
    <View style={[{ width }, style]} onLayout={handleLayout}>
      <MemoizedImg />
      {isLoading && (
        <PlaceholderWrapper
          $width={imageSize.width || 0}
          $height={imageSize.height || 0}
          entering={FadeIn}
          exiting={FadeOut.duration(1000)}
        >
          <SkeletonPlaceholder speed={1000} backgroundColor={colors.gray}>
            <SkeletonPlaceholder.Item width="100%" height={dynamicHeight || 100} borderRadius={10} opacity={0.3} />
          </SkeletonPlaceholder>
        </PlaceholderWrapper>
      )}
    </View>
  );
});
