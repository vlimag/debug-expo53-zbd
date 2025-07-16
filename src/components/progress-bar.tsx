import React, { memo, useEffect } from 'react';
import styled from 'styled-components/native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Platform, View } from 'react-native';

// Constants
import { colors } from '../theme';
import { PLATFORM_IOS } from '../constants/platform';

// Hooks
import { usePrevious } from '../hooks/usePrevious';

const isIos = Platform.OS === PLATFORM_IOS;

const ProgressBarWrapper = styled.View`
  flex-direction: row;
  margin: 0px 20px 20px 20px;
`;

const ProgressBlockWrapper = styled.View`
  flex: 1;
  margin: 10px;
  height: 5px;
  border-radius: 5px;
  position: relative;
  overflow: hidden;
`;
const ProgressBlock = styled.View`
  background-color: ${colors.lightGray2};
  width: 100%;
  height: 100%;
`;

// Animated view on Android causes an issue with the keyboard showing on Samsung devices
const ProgressBlockTwo = styled(isIos ? Animated.View : View)`
  background-color: ${colors.magicBlue};
  position: absolute;
  height: 100%;
`;

type ProgressBarProps = {
  totalSteps: number;
  currentStep: number;
};

type SingleProgressBlockIProps = {
  step: number;
  currentStep: number;
};

/**
 * Used on Onboarding, animates steps.
 *
 * @remarks
 * for some reason the animation makes the whole screen lag on android.
 * disabled animations on android.
 */
const SingleProgressBlock = memo(({ step, currentStep }: SingleProgressBlockIProps) => {
  const previousValue = usePrevious(-1) as number;
  const shouldBeFilled = step <= currentStep;

  const width = isIos ? useSharedValue(shouldBeFilled || step > (previousValue ?? -1) ? 0 : 100) : { value: 0 };

  useEffect(() => {
    if (isIos) {
      width.value = withTiming(shouldBeFilled ? 100 : 0, {
        duration: shouldBeFilled ? 500 : 300,
        easing: Easing.inOut(Easing.quad),
      });
    }
  }, [currentStep]);

  const animatedDefault = isIos
    ? useAnimatedStyle(() => ({
        width: width.value,
      }))
    : null;

  return (
    <ProgressBlockWrapper>
      <ProgressBlock />
      <ProgressBlockTwo style={isIos ? [animatedDefault] : { width: shouldBeFilled ? 100 : 0 }} />
    </ProgressBlockWrapper>
  );
});

export const ProgressBar = ({ totalSteps, currentStep }: ProgressBarProps) => {
  return (
    <ProgressBarWrapper>
      {Array.from(
        {
          length: totalSteps,
        },
        (_, index) => (
          <SingleProgressBlock key={index} step={index} currentStep={currentStep} />
        )
      )}
    </ProgressBarWrapper>
  );
};
