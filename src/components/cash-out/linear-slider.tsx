import styled from 'styled-components/native';
import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { PanResponder, ActivityIndicator } from 'react-native';
import Animated, { BounceIn, FadeIn, FadeOut, useSharedValue } from 'react-native-reanimated';
import Svg, { Path, Circle, G, Line } from 'react-native-svg';
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../icon';

// Constants & theme
import { ICONS } from '../../constants/icons';
import { colors, spacing } from '../../theme';
import { CASHOUT_SLIDER_TEST_ID } from '../../constants/tests';

// Selectors
import { selectTheme } from '../../selectors/theme';

// Hooks
import { useScreen } from '../../hooks/useScreen';

const circleRadiusValue = 28;
const AnimatedPath = Animated.createAnimatedComponent(Path);
const Wrapper = styled.View`
  width: 100%;
  position: relative;
  margin-top: 20px;
  align-items: center;
  justify-content: center;
  pointer-events: ${({ $disabled }) => ($disabled ? 'none' : 'auto')};
`;

const DescriptionWrapper = styled(Animated.View)`
  flex-direction: row;
  position: absolute;
  padding-bottom: 05px;
  top: 13px;
`;

const Description = styled.Text`
  line-height: 20px;
  color: ${({ $endX, $theme }) => ($endX < 40 ? $theme.colors.linearLabelStart : $theme.colors.linearLabelEnd)};
`;

const IconWrapper = styled.View`
  top: 10px;
  position: absolute;
  left: ${({ $endX }) => $endX - 12}px;
`;

const RightIconWrapper = styled(IconWrapper)`
  left: auto;
  right: 14px;
`;

const AnimatedCircle = styled(Animated.View)`
  top: -7px;
  position: absolute;
  border: 4px solid ${colors.magicBlue};
  right: -2px;
  height: ${circleRadiusValue * 2.15}px;
  width: ${circleRadiusValue * 2.15}px;
  border-radius: 30px;
  background-color: ${colors.white};
`;

type LinearSliderProps = {
  dialWidth?: number;
  fillColor?: string;
  initialLabel?: string;
  strokeWidth?: number;
  circleRadius?: number;
  loading?: Boolean;
  width?: number;
  action: (...args: Array<any>) => any;
  loadingText?: string;
};
const LinearSlider = forwardRef(
  (
    {
      dialWidth = circleRadiusValue * 4,
      fillColor = 'none',
      strokeWidth = circleRadiusValue * 4,
      circleRadius = circleRadiusValue,
      initialLabel,
      loadingText = 'Processing...',
      loading,
      action,
      width,
    }: LinearSliderProps,
    ref
  ) => {
    const { screenWidth } = useScreen();
    const [endX, setEndX] = useState(circleRadius);
    const [triggerAction, setTriggerAction] = useState(0);
    const theme = useSelector(selectTheme);
    const offset = useSharedValue(0);

    const resetSlider = () => {
      setEndX(circleRadius);
    };

    useImperativeHandle(ref, () => ({
      resetSlider,
    }));

    useEffect(() => {
      if (triggerAction === 1) {
        action?.();
        impactAsync(ImpactFeedbackStyle.Light);
        setTimeout(() => {
          offset.value = 1.01;
        }, 400);
      }
    }, [triggerAction]);

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderEnd: (e, gs) => {
          const maxX = screenWidth - spacing.base * 4 - circleRadius;
          gs.moveX <= maxX - 20 && setEndX(circleRadius);
        },
        onPanResponderMove: (e, gs) => {
          const maxX = screenWidth - spacing.base * 6 - circleRadius;
          let final;

          if (gs.moveX > maxX - 20) {
            final = maxX;
            setTriggerAction(triggerAction + 1);
          }

          if (gs.moveX < 35) final = circleRadius;
          if (gs.moveX <= maxX - 20 && gs.moveX >= 35) final = gs.moveX;
          setEndX(final);
        },
      })
    ).current;
    const inactiveColor = theme.colors.radialInactive;

    const getSliderText = () => {
      if (loading) return loadingText;
      if (endX < 40) return initialLabel || 'Drag to Create Card';
      return 'Confirmed';
    };

    return (
      <Wrapper $disabled={loading}>
        <Svg width={width} height={100}>
          <Line
            x1={circleRadius}
            x2={width ? width - circleRadius : 0}
            stroke={loading ? theme.colors.sliderBg : colors.magicBlue}
            strokeWidth={strokeWidth}
            fill={fillColor}
          />
          <AnimatedPath
            stroke={theme.colors.linearInactive}
            strokeWidth={dialWidth}
            fill="none"
            d={`M ${circleRadius} 0 L ${endX} 0`}
            // @ts-ignore
            roundedCorners
            startingCircleColor={inactiveColor}
          />
          <Circle
            r={circleRadius}
            cx={width ? width - circleRadius : 0}
            cy={circleRadius}
            fill={loading ? theme.colors.sliderBg : colors.lightBlue}
          />
          <Circle
            r={circleRadius - 5}
            cx={width ? width - circleRadius : 0}
            cy={circleRadius}
            fill={loading ? theme.colors.sliderBg : colors.lightBlue}
          />
          <Circle r={circleRadius} cx={circleRadius} cy={circleRadius} fill={theme.colors.linearInactive} />
          <Circle
            r={circleRadius}
            cx={endX}
            cy={circleRadius}
            fill={loading ? theme.colors.sliderBg : colors.darkBlue}
          />
          <G x={width} y={0}>
            <Circle
              r={circleRadius - 5}
              cx={endX - (width ? width : 0)}
              cy={circleRadius}
              fill={colors.white}
              testID={CASHOUT_SLIDER_TEST_ID}
              {...panResponder.panHandlers}
            />
          </G>
        </Svg>
        {(endX < 40 || endX > width - 40) && (
          <DescriptionWrapper entering={FadeIn} exiting={FadeOut}>
            {loading && (
              <ActivityIndicator
                color={colors.white}
                style={{
                  marginRight: spacing.base * 2,
                }}
              />
            )}
            <Description $theme={theme} $endX={endX}>
              {getSliderText()}
            </Description>
          </DescriptionWrapper>
        )}
        {endX > width - 40 && <AnimatedCircle entering={BounceIn} $endX={endX} />}
        <IconWrapper $endX={endX} pointerEvents="none">
          <Icon name={endX < width - 40 ? ICONS.ARROW_RIGHT : ICONS.CHECK} size={26} color={colors.darkOverlay} />
        </IconWrapper>
        {!loading && (
          <RightIconWrapper $endX={endX} pointerEvents="none">
            <Icon name={ICONS.CHECK} size={26} color={endX < width - 40 ? colors.white : colors.darkOverlay} />
          </RightIconWrapper>
        )}
      </Wrapper>
    );
  }
);

export default LinearSlider;
