import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { StyleSheet, Image } from 'react-native';
import styled from 'styled-components/native';
import Zoom from 'react-native-zoom-reanimated';
import { BlurView } from '@react-native-community/blur';
import FastImage from '@d11/react-native-fast-image';

// Constants
import { RESIZE_COVER } from '../../constants/image';
import { spacing } from '../../theme';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

const OutterWrapper = styled(Animated.View)`
  border-radius: ${({ isFullScreen }) => (isFullScreen ? '0' : '10px')};
  overflow: hidden;
  width: ${({ width }) => `${width}px`};
  height: ${({ height, isFullScreen }) => (isFullScreen ? '100%' : `${height}px`)};
`;

const BlurWrapper = styled.View`
  justify-content: flex-end;
  align-items: flex-end;
  padding-bottom: ${spacing.base}px;
  padding-right: ${spacing.base}px;
`;

export const DynamicStyledFastImage = memo(
  ({
    imageUrl,
    width,
    fixedHeight,
    hasPinch,
    isHome,
    customStyle,
    setImgHeight,
    isFullScreen = false,
    resizeMode,
  }: {
    imageUrl: string;
    width: number;
    fixedHeight?: number;
    hasPinch?: boolean;
    isHome?: boolean;
    customStyle?: Object;
    setImgHeight?: Function;
    isFullScreen?: boolean;
    resizeMode?: string;
  }) => {
    const [height, setHeight] = useState(0);
    const imageRef = useRef();

    const Wrapper = useCallback(({ children }) => (hasPinch ? <Zoom>{children}</Zoom> : <>{children}</>), []);

    const handleHeight = (): number => {
      const height = 200;
      const newHeight = height > 400 && !hasPinch ? 400 : height;
      setImgHeight?.(newHeight);
      return newHeight;
    };

    const handleLoad = () => {
      if (height === 0 && !fixedHeight) setHeight(handleHeight());
    };

    const StyledFastImage = useMemo(
      () =>
        styled(isFullScreen ? FastImage : Image)`
          width: ${({ width }) => `${width}px`};
          height: ${({ height }) => `${height || 200}px`};
          border-radius: ${({ isFullScreen }) => (isFullScreen ? '0' : '10px')};
          margin-top: ${spacing.base}px;
        `,
      [isFullScreen, width, height]
    );

    const renderImage = useCallback(
      () => (
        <StyledFastImage
          isFullScreen={isFullScreen}
          style={customStyle}
          ref={imageRef}
          resizeMode={resizeMode ? resizeMode : RESIZE_COVER}
          source={{ uri: imageUrl }}
          width={width}
          height={fixedHeight || height}
          onLoad={handleLoad}
        />
      ),
      [imageUrl, height]
    );

    const shouldBlur = () => {
      if (
        isHome &&
        (height > 50 || fixedHeight > 50) &&
        !imageUrl.includes('giphy.com') &&
        !imageUrl.includes('cdn.zbd.gg')
      )
        return true;
      return false;
    };

    if (!imageUrl) return;

    return (
      <OutterWrapper
        entering={FadeIn}
        exiting={FadeOut}
        style={customStyle}
        height={fixedHeight || height}
        width={width}
        isFullScreen={isFullScreen}
      >
        <Wrapper>
          {renderImage()}
          {shouldBlur() && (
            <>
              <BlurView
                style={[
                  {
                    ...(StyleSheet.absoluteFill as object),
                  },
                  !isFullScreen && { borderRadius: 10 },
                ]}
                blurType="light"
                blurAmount={5}
              />
              <BlurWrapper style={StyleSheet.absoluteFill} pointerEvents="none">
                <PrimaryLabel>View Image</PrimaryLabel>
              </BlurWrapper>
            </>
          )}
        </Wrapper>
      </OutterWrapper>
    );
  }
);
