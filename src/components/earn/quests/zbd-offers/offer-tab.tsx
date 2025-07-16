import React, { memo, useCallback, useEffect } from 'react';
import { View, Pressable, LayoutChangeEvent } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

// Constants
import { colors, spacing, typo } from '../../../../theme';
import { LIGHT_THEME } from '../../../../constants/themes';

// Components
import { AutoResizeLocalImage } from '../../../image/dynamic-local-image';
import { PrimaryLabel } from '../../../atoms/styled-atoms/styled';

// Assets
import questsImg from '../../../../assets/images/earn/zbd-offers/quests.png';

// Utils
import { getButtonTestIdForRoute } from '../../../../utils/earn-activity';

// Hooks
import { useScreen } from '../../../../hooks/useScreen';

const TabContainer = styled.View`
  height: 35px;
  position: relative;
  flex-direction: row;
  align-items: center;
  border-radius: 25px;
  justify-content: center;
  margin: 0 ${spacing.base * 3}px 0;
  background-color: ${({ theme }) => theme.colors.background8};
  margin-bottom: ${spacing.base}px;
`;

const AnimatedBackground = styled(Animated.View)`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 50%;
  border-radius: 25px;
  background-color: ${colors.magicBlue};
`;

const TabButton = styled(Pressable)`
  z-index: 1;
  flex: 1;
  height: 100%;
  align-items: center;
  justify-content: center;
  border-radius: 25px;
`;

const AnimatedText = Animated.createAnimatedComponent(PrimaryLabel);

const TabLabel = styled(AnimatedText)`
  font-size: ${typo.size.middle}px;
`;

const ImageContainer = styled(View)`
  align-items: center;
  justify-content: center;
  margin: ${spacing.base * 2}px 0 ${spacing.base * 3}px;
`;

export const OfferTab = memo(
  ({
    state,
    descriptors,
    navigation,
    onLayout,
    style,
    showBanner = true,
  }: MaterialTopTabBarProps & {
    onLayout: (e: LayoutChangeEvent) => void;
    style: any;
    showBanner?: boolean;
  }) => {
    const theme = useTheme();
    const containerWidth = useSharedValue(0);
    const springValue = useSharedValue(0);
    const activeIndex = state.index;
    const { screenWidth } = useScreen();

    const handleLayout = useCallback(
      (event: LayoutChangeEvent) => {
        containerWidth.value = event.nativeEvent.layout.width;
        onLayout(event);
      },
      [onLayout]
    );

    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [
          {
            translateX: interpolate(springValue.value, [0, 1], [0, containerWidth.value / 2]),
          },
        ],
      };
    });

    useEffect(() => {
      springValue.value = withSpring(activeIndex, {
        overshootClamping: true,
      });
    }, [activeIndex]);

    const unselectedColor = theme.type === LIGHT_THEME ? colors.dark : colors.white;

    const firstTabStyle = useAnimatedStyle(
      () => ({
        color: interpolateColor(springValue.value, [0, 1], [colors.white, unselectedColor], 'HSV'),
      }),
      [unselectedColor]
    );

    const secondTabStyle = useAnimatedStyle(
      () => ({
        color: interpolateColor(springValue.value, [0, 1], [unselectedColor, colors.white], 'HSV'),
      }),
      [unselectedColor]
    );

    return (
      <Animated.View style={style}>
        {showBanner && (
          <ImageContainer>
            <AutoResizeLocalImage imageSource={questsImg} width={screenWidth - spacing.base * 16} />
          </ImageContainer>
        )}
        <TabContainer onLayout={handleLayout}>
          <AnimatedBackground style={animatedStyle} />
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.title || route.name;
            const isFocused = state.index === index;

            const onPress = useCallback(() => {
              !isFocused && navigation.navigate(route.name);
            }, [isFocused, navigation, route.name]);

            return (
              <TabButton testID={getButtonTestIdForRoute({ routeName: route.name })} key={route.key} onPress={onPress}>
                <TabLabel style={index === 0 ? firstTabStyle : secondTabStyle}>{label}</TabLabel>
              </TabButton>
            );
          })}
        </TabContainer>
      </Animated.View>
    );
  }
);
