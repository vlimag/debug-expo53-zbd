import React, { useState, useEffect, useMemo, memo } from 'react';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Image, ImageSourcePropType, ViewStyle } from 'react-native';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { RESIZE_CONTAIN } from '../../constants/image';
import { isString } from '../../utils/type';

interface ImageProps {
  imageSource: number | Source;
  width?: string | number;
  style?: object;
}

export const AutoResizeLocalImage = memo(({ imageSource, width = '100%', style = {} }: ImageProps) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [parentWidth, setParentWidth] = useState(0);

  useEffect(() => {
    // Get the original image dimensions
    const source = Image.resolveAssetSource(imageSource as ImageSourcePropType);
    setImageSize({ width: source?.width || 0, height: source?.height || 0 });
  }, [imageSource]);

  // Calculate dynamic height based on the width
  const dynamicHeight = parentWidth > 0 ? (imageSize.height / imageSize.width) * parentWidth : 0;

  // Calculate the numeric width based on the parent component's width if in percentage
  const resolvedWidth = isString(width) && width.includes('%') ? (parseFloat(width) / 100) * parentWidth : width;

  const imageStyle = useMemo(
    () => ({
      width: resolvedWidth as number,
      height: dynamicHeight,
    }),
    [resolvedWidth, dynamicHeight]
  );

  return (
    <Animated.View
      entering={FadeIn.delay(200)}
      style={{ width, ...style } as ViewStyle}
      onLayout={(event) => {
        const { width } = event.nativeEvent.layout;
        setParentWidth(width);
      }}
    >
      <FastImage source={imageSource} style={imageStyle} resizeMode={RESIZE_CONTAIN} />
    </Animated.View>
  );
});
