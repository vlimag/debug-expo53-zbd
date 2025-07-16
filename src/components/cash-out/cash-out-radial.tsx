/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import Animated, { FadeInUp } from 'react-native-reanimated';

// Components
import CircleSlider from './circle-slider';

// Redux
import { selectTheme } from '../../selectors/theme';

// THEME
import { spacing, typo } from '../../theme';
import { MIN_REQUIRED } from '../../constants/cash-out';

// Constants
import { CASHOUT_RADIAL_WRAPPER_TEST_ID } from '../../constants/tests';

// Hooks
import { useScreen } from '../../hooks/useScreen';

const RadialWrapper = styled(Animated.View)<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth}px;
  align-items: center;
`;

const SliderWrapper = styled.View<{ $screenWidth: number; $screenHeight: number }>`
  height: ${({ $screenWidth, $screenHeight }) => $screenWidth - spacing.base * ($screenHeight > 700 ? 8 : 12)}px;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 8}px;
  align-items: center;
  justify-content: center;
  margin: ${spacing.base * 4}px ${spacing.base * 2}px 0;
`;

const HeaderWrapper = styled.View`
  align-items: center;
  margin: ${spacing.base * 4}px 0 ${spacing.base * 2}px 0;
`;

const HeaderTitle = styled.Text`
  font-family: ${typo.main.whyteSuper};
  color: ${({ $theme }) => $theme.colors.textPrimary};
  font-size: ${typo.size.large}px;
`;

const HeaderDescription = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ $theme }) => $theme.colors.cashOutNeutral2};
  font-size: ${typo.size.regular}px;
`;

type CashOutRadialProps = {
  balance: number;
  value: number;
  setValue: (...args: Array<any>) => any;
  selectedValueFiat: string;
  setSelectedValue: (...args: Array<any>) => any;
};

export const CashOutRadial = ({
  balance,
  setSelectedValue,
  selectedValueFiat,
  setValue,
  value,
}: CashOutRadialProps) => {
  const { screenWidth, screenHeight } = useScreen();
  const [circlePosition, setCirclePosition] = useState<{
    x?: number;
    y?: number;
  }>({});
  const theme = useSelector(selectTheme);
  const shouldHide = balance < MIN_REQUIRED;

  const onLayout = (event): void => {
    const { x, y, height, width: layoutWidth } = event.nativeEvent.layout;
    const yValue = parseInt(y + height / 2) + 40; // 40 as caliber for screen

    yValue > 200 &&
      setCirclePosition({
        x: parseInt(x + layoutWidth / 2),
        y: yValue,
      });
  };

  return (
    <RadialWrapper $screenWidth={screenWidth} entering={FadeInUp}>
      <HeaderWrapper>
        <HeaderTitle $theme={theme}>WITHDRAW</HeaderTitle>
        <HeaderDescription $theme={theme}> Move slider to choose amount</HeaderDescription>
      </HeaderWrapper>
      <SliderWrapper
        $screenWidth={screenWidth}
        $screenHeight={screenHeight}
        onLayout={onLayout}
        testID={CASHOUT_RADIAL_WRAPPER_TEST_ID}
      >
        {circlePosition.y && (
          <CircleSlider
            value={value}
            theme={theme}
            balance={balance}
            setValue={setValue}
            shouldHide={shouldHide}
            yCenter={circlePosition.y}
            selectedValueFiat={selectedValueFiat}
            setSelectedValue={setSelectedValue}
          />
        )}
      </SliderWrapper>
    </RadialWrapper>
  );
};
