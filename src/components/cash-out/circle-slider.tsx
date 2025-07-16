import styled from 'styled-components/native';
import Svg, { Circle, G } from 'react-native-svg';
import React, { useState, useRef, useCallback, useEffect, memo } from 'react';
import { PanResponder, Animated, Easing } from 'react-native';
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';

// Components
import { Icon } from '../icon';
import GradientPath from './svg-gradient-path';
import { RemainingWrapper } from './remaning-balance';

// Utils
import { formatMsatToSat } from '../../utils/amounts';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// THEME & Constants
import { colors, spacing, typo } from '../../theme';
import { CASH_OUT_MAX_ANGLE, MIN_REQUIRED } from '../../constants/cash-out';
import { ICONS, REMIX } from '../../constants/icons';
import { CASHOUT_CIRCLE_SLIDER_TEST_ID } from '../../constants/tests';

const AnimatedGradientPath = Animated.createAnimatedComponent(GradientPath);
const Wrapper = styled.View`
  width: 100%;
  position: relative;
  align-items: center;
  justify-content: center;
  margin-bottom: ${spacing.base}px;
`;

const ValueContainer = styled.View`
  top: 0;
  width: 100%;
  height: 100%;
  position: absolute;
  align-items: center;
  justify-content: center;
`;

const ValueLabel = styled.Text`
  font-size: ${typo.size.large2}px;
  font-family: ${typo.main.whyteSuper};
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const SatsBalanceLabel = styled.Text`
  color: ${({ $theme }) => $theme.colors.neutralText};
  font-family: ${typo.main.whyteRegular};
  margin-left: ${spacing.base / 3}px;
  margin-top: -2px;
`;

const MinRequiredLabel = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ $theme }) => $theme.colors.neutralText};
`;

const MinRequiredSatsLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ $theme }) => $theme.colors.textPrimary};
`;

const SatsLabelContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

const AuxCircleContainer = styled.View`
  flex: 1;
  position: absolute;
  background-color: #00f;
  justify-content: center;
  align-items: center;
`;

const AuxCircleItem = styled(Animated.View)<{ $screenWidth: number }>`
  position: absolute;
  align-items: center;
  z-index: 200;
  height: ${({ $screenWidth }) => ($screenWidth || 0) - 90}px;
`;

const AuxCircle = styled.View`
  width: 38px;
  height: 38px;
  background-color: #fff;
  border-radius: 200px;
`;

type CircleSliderProps = {
  btnRadius?: number;
  dialRadius?: number;
  dialWidth?: number;
  fillColor?: string;
  selectedValueFiat: string;
  setSelectedValue: (...args: Array<any>) => any;
  strokeWidth?: number;
  value: number;
  setValue: (...args: Array<any>) => any;
  theme?: Record<string, any>;
  balance: string | number;
  price?: string;
  min?: number;
  max?: number;
  shouldHide?: Boolean;
  xCenter?: number;
  yCenter?: number;
};

const CircleSlider = ({
  btnRadius = 30,
  dialRadius,
  dialWidth = 50,
  fillColor = 'none',
  setSelectedValue,
  strokeWidth = 50,
  value = 0,
  setValue,
  theme,
  balance,
  max = CASH_OUT_MAX_ANGLE,
  shouldHide,
  xCenter,
  yCenter,
}: CircleSliderProps) => {
  const { screenWidth, screenHeight } = useScreen();

  // Set default values using the hook
  const defaultDialRadius = dialRadius ?? screenWidth / 2 - spacing.base * 8;
  const defaultXCenter = xCenter ?? screenWidth / 2;
  const defaultYCenter = yCenter ?? screenHeight / 2;

  const [angle, setAngle] = useState(value);
  const [hideAuxCircle, setHideAuxCircle] = useState(false);
  const fillPercent = useRef(new Animated.Value(parseInt(String(value)) === parseInt(String(max)) ? 0 : 1)).current;

  useEffect(() => {
    const fillAnim = () => {
      Animated.timing(fillPercent, {
        toValue: 1,
        duration: 1000,
        delay: 0,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }).start();
    };

    setTimeout(
      () => {
        setHideAuxCircle(true);
      },
      value === max ? 720 : 0
    );
    fillAnim();
    shouldHide && setAngle(0);
  }, []);

  useEffect(() => {
    setValue(angle);
  }, [angle]);

  const handleLogic = (a: number, isMax: boolean = false) =>
    setAngle((prev) => {
      const moduleCond = Math.abs(a - prev) > 90;
      const cond1 = isMax ? a > 340 : a <= 15;
      const cond2 = isMax ? prev < 180 : prev > 180;
      const cond3 = prev !== (isMax ? max : 0);
      const cond4 = isMax ? prev < 30 : prev >= 340;

      if (cond1) {
        if (moduleCond || cond2) return prev;
        cond3 && impactAsync(ImpactFeedbackStyle.Light);
        return isMax ? max : 0;
      }

      if (moduleCond || cond4) return prev;
      return a;
    });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderMove: (e, gs) => {
        const xOrigin = defaultXCenter - (defaultDialRadius + btnRadius);
        const yOrigin = defaultYCenter - (defaultDialRadius + btnRadius);
        const a = cartesianToPolar(gs.moveX - xOrigin, gs.moveY - yOrigin);
        if (a <= 180) return handleLogic(a);
        handleLogic(a, true);
      },
    })
  ).current;
  const polarToCartesian = useCallback(
    (angleAux) => {
      const r = defaultDialRadius;
      const hC = defaultDialRadius + btnRadius;
      const a = ((angleAux - 90) * Math.PI) / 180.0;
      const x = hC + r * Math.cos(a);
      const y = hC + r * Math.sin(a);
      return {
        x,
        y,
      };
    },
    [defaultDialRadius, btnRadius]
  );
  const cartesianToPolar = useCallback(
    (x, y) => {
      const hC = defaultDialRadius + btnRadius;

      if (x === 0) {
        return y > hC ? 0 : 180;
      }

      if (y === 0) {
        return x > hC ? 90 : 270;
      }

      return Math.round((Math.atan((y - hC) / (x - hC)) * 180) / Math.PI) + (x > hC ? 90 : 270);
    },
    [defaultDialRadius, btnRadius]
  );

  const handleValue = (): number => {
    const valueAux = parseInt(String((parseInt(String(angle)) * parseInt(String(balance))) / max));
    setSelectedValue(valueAux);
    return valueAux;
  };

  const sliderWidth = (defaultDialRadius + btnRadius) * 2;
  const bR = btnRadius;
  const dR = defaultDialRadius;
  const startCoord = polarToCartesian(0);
  const endCoord = polarToCartesian(angle);
  const inactiveColor = theme.colors.radialInactive;
  const inputRange = [0, 1];
  const outputRange = ['0deg', '359deg'];
  const rotate = fillPercent.interpolate({
    inputRange,
    outputRange,
  });
  const transform = [
    {
      rotate,
    },
  ];

  return (
    <>
      <Wrapper>
        <Svg width={sliderWidth} height={sliderWidth}>
          <Circle
            r={dR}
            cx={sliderWidth / 2}
            cy={sliderWidth / 2}
            stroke={inactiveColor}
            strokeWidth={strokeWidth}
            fill={fillColor}
          />

          {angle > 1 && angle <= max && !shouldHide && (
            <AnimatedGradientPath
              precision={8}
              strokeWidth={dialWidth}
              // @ts-ignore
              fill="none"
              d={`M${startCoord.x} ${startCoord.y} A ${dR} ${dR} 0 ${angle > 180 ? 1 : 0} 1 ${endCoord.x} ${
                endCoord.y
              }`}
              colors={[colors.magicBlue, colors.blueGradient]}
              roundedCorners
              percent={fillPercent}
              startingCircleColor={inactiveColor}
            />
          )}
          {!shouldHide && (
            <G x={endCoord.x - bR} y={endCoord.y - bR}>
              <Circle
                testID={CASHOUT_CIRCLE_SLIDER_TEST_ID}
                r={bR - 12}
                cx={bR}
                cy={bR}
                fill={hideAuxCircle ? colors.white : inactiveColor}
                {...panResponder.panHandlers}
              />
            </G>
          )}
        </Svg>
        {!hideAuxCircle && (
          <AuxCircleContainer pointerEvents="none">
            <AuxCircleItem
              $screenWidth={screenWidth}
              style={[
                {
                  transform,
                },
              ]}
            >
              <AuxCircle />
            </AuxCircleItem>
          </AuxCircleContainer>
        )}
        <ValueContainer pointerEvents="none">
          {shouldHide ? (
            <>
              <MinRequiredLabel $theme={theme}>Minimum Withdraw amount:</MinRequiredLabel>
              <MinRequiredSatsLabel $theme={theme}>{formatMsatToSat(MIN_REQUIRED)} sats</MinRequiredSatsLabel>
            </>
          ) : (
            <>
              <ValueLabel $theme={theme}>{formatMsatToSat(handleValue())}</ValueLabel>
              <SatsLabelContainer>
                <Icon name={ICONS.RMX_BITCOIN} type={REMIX} size={18} color={theme.colors.neutralText} />
                <SatsBalanceLabel $theme={theme}>{`sat${handleValue() > 1 ? 's' : ''}`}</SatsBalanceLabel>
              </SatsLabelContainer>
            </>
          )}
        </ValueContainer>
      </Wrapper>
      <RemainingWrapper value={formatMsatToSat(parseInt(String(balance)) - handleValue())} />
    </>
  );
};

export default memo(CircleSlider, (prevProps, nextProps) => {
  if (prevProps.yCenter !== nextProps.yCenter) {
    return false;
  }

  return true;
});
