import React, { useRef, useState, useEffect } from 'react';
import { Text, ScrollView, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import Animated, { FadeInDown } from 'react-native-reanimated';
import styled from 'styled-components/native';
import * as Animatable from 'react-native-animatable';
import numeral from 'numeral';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { Keyboard } from './atoms/keyboard';
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Utils
import { numberWithCommas } from '../utils/number';

// Actions
import { setKeyboardAmount, setKeyboardAmountFast, toggleKeyboardUnit } from '../actions/keyboard';

// Selectors
import { selectKeyboard } from '../selectors/keyboard';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

// Constants
import { FIAT_UNIT } from '../constants/units';
import { colors, typo } from '../theme';
import { PLATFORM_IOS } from '../constants/platform';

const AnimatableText = Animatable.createAnimatableComponent(Text);

const Wrapper = styled(Animated.View)<{ $screenHeight: number }>`
  background-color: ${({ theme }) => theme.colors.background};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: ${({ $screenHeight }) => (Platform.OS === PLATFORM_IOS ? $screenHeight - 230 : $screenHeight - 200)}px;
`;

const Dials = styled.View<{ $screenHeight: number }>`
  margin-top: ${({ $screenHeight }) => ($screenHeight < 600 ? '10px' : '35px')};
  gap: 10px;
`;

const PrimaryCurrency = styled.View`
  position: relative;
  justify-content: center;
  flex-direction: row;
  align-items: flex-end;
`;

const InputContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-end;
  position: relative;
`;

const DisplayText = styled(AnimatableText)`
  font-size: 48px;
  line-height: 56px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.defaultText};
`;

const KeyboardContainer = styled.View`
  width: 100%;
  margin-top: 20px;
`;

const Message = styled(PrimaryLabel)`
  color: ${({ theme, $error }) => ($error ? colors.red2 : theme.colors.defaultText)};
  font-size: 12px;
  line-height: 16px;
  text-align: center;
`;

export const AmountSimple = ({
  onSetFiat,
  minAmountFiat,
  maxAmountFiat,
}: {
  onSetFiat?: (number) => void;
  maxAmountFiat: number | null;
  minAmountFiat: number | null;
}) => {
  const { screenHeight } = useScreen();
  const amountValueRef = useRef(null);
  const dispatch = useAppDispatch();
  const keyboard = useSelector(selectKeyboard);
  const [fiat, setFiat] = useState<number>(0);

  useEffect(() => {
    onSetFiat?.(fiat);
  }, [fiat]);

  useEffect(() => {
    setFiat(keyboard.amount);
  }, [keyboard.amount]);

  useEffect(() => {
    if (keyboard.unit === FIAT_UNIT) dispatch(toggleKeyboardUnit());
    const toAddToKeyboard = `${parseFloat('0.00').toFixed(2)}`;
    dispatch(setKeyboardAmountFast(toAddToKeyboard !== '0.00' ? toAddToKeyboard : '0'));
  }, []);

  const handleInputValue = () => {
    return numberWithCommas(fiat.toString());
  };

  const renderMessage = () => {
    if (minAmountFiat >= maxAmountFiat) return 'Your wallet balance is too high to buy Bitcoin.';
    return `Please select an amount between $${numeral(minAmountFiat).format('0,0')} and $${numeral(
      maxAmountFiat
    ).format('0,0')}`;
  };

  return (
    <ScreenWrapperContainer>
      <Wrapper $screenHeight={screenHeight} entering={FadeInDown}>
        <ScrollView
          contentContainerStyle={{
            flex: 1,
            justifyContent: 'center',
          }}
          showsVerticalScrollIndicator
          persistentScrollbar
        >
          <Dials $screenHeight={screenHeight}>
            <PrimaryCurrency>
              <InputContainer>
                <DisplayText ref={amountValueRef}>${handleInputValue()}</DisplayText>
              </InputContainer>
            </PrimaryCurrency>
          </Dials>
        </ScrollView>

        {minAmountFiat && maxAmountFiat && (
          <Animated.View entering={FadeInDown}>
            <Message $error={minAmountFiat >= maxAmountFiat}>{renderMessage()}</Message>
          </Animated.View>
        )}

        <KeyboardContainer>
          <Keyboard unit={FIAT_UNIT} setKeyboardAmount={(n) => dispatch(setKeyboardAmount(n))} />
        </KeyboardContainer>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
