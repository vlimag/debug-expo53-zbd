import React, { useState, useCallback, memo } from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { TouchableOpacity } from 'react-native';
import { typo, spacing } from '../theme';

// Styled Components
const Wrapper = styled.View`
  width: 100%;
  align-items: center;
  justify-content: center;
  padding-top: ${2 * spacing.base}px;
  padding-bottom: ${2 * spacing.base}px;
  border-top-width: 1px;
  border-bottom-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.mainDetailBorder};
  border-bottom-color: ${({ theme }) => theme.colors.mainDetailBorder};
  background-color: ${({ theme }) => theme.colors.mainDetailBackground};
`;

const TotalText = styled(Animated.Text)<{ isNotNumbers: boolean }>`
  font-size: ${({ isNotNumbers }) => (isNotNumbers ? '60px' : '66px')};
  width: 100%;
  line-height: ${({ isNotNumbers }) => (isNotNumbers ? '72px' : '78px')};
  letter-spacing: ${({ isNotNumbers }) => (isNotNumbers ? typo.letterSpacing.tighter : -3)}px;
  text-align: center;
  font-family: ${typo.main.bold};
  color: ${({ theme }) => theme.colors.mainDetailText};
`;

const HiddenTotal = styled(TotalText)`
  padding-top: 15px;
  padding-bottom: 5px;
  margin-bottom: -15px;
`;

const LabelText = styled.Text`
  margin-top: 5px;
  font-size: ${typo.size.small}px;
  font-family: ${typo.main.semiBold};
  letter-spacing: ${typo.letterSpacing.loose}px;
  color: ${({ theme }) => theme.colors.mainDetailDescription};
`;

const CurrencyText = styled.Text`
  padding-top: 0;
  padding-bottom: 5px;
  font-size: ${typo.size.small}px;
  font-family: ${typo.main.semiBold};
  letter-spacing: ${typo.letterSpacing.loose}px;
  color: ${({ theme }) => theme.colors.mainDetailDescription};
`;

const ValueWrapper = styled.View`
  position: relative;
`;

const MultiplierWrapper = styled.View`
  top: 25px;
  width: 27px;
  right: -32px;
  height: 27px;
  border-radius: 50px;
  position: absolute;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.lnurlPayMultiplierWrapper};
`;

const MultiplierText = styled.Text`
  font-size: ${typo.size.tiny}px;
  font-family: ${typo.main.bold};
  letter-spacing: ${typo.letterSpacing.loose}px;
  color: ${({ theme }) => theme.colors.lnurlPayMultiplierText};
`;

type MainDetailProps = {
  value: string;
  label?: string;
  hideOnPress?: boolean;
  isNotNumbers?: boolean;
  handlePress?: (...args: Array<any>) => any;
  secondaryLabel?: string | null | undefined;
  hiddenOnRender?: boolean;
  hasMultiplier?: boolean;
  multiplierValue?: string;
};

export const MainDetail: React.FC<MainDetailProps> = memo(
  ({
    value,
    label,
    isNotNumbers = false,
    hideOnPress = false,
    secondaryLabel = '',
    handlePress = () => {},
    hiddenOnRender = false,
    hasMultiplier = false,
    multiplierValue = '',
  }) => {
    const [isVisible, setIsVisible] = useState(!hiddenOnRender);

    const toggleViewCode = useCallback(() => {
      setIsVisible((prev) => !prev);
    }, []);

    const handlePressWithToggle = useCallback(() => {
      handlePress();
      toggleViewCode();
    }, [handlePress, toggleViewCode]);

    return (
      <Wrapper>
        {!!secondaryLabel && <CurrencyText>{secondaryLabel}</CurrencyText>}
        <TouchableOpacity activeOpacity={1} onPress={handlePressWithToggle}>
          {hideOnPress ? (
            isVisible ? (
              <TotalText isNotNumbers={isNotNumbers}>{value}</TotalText>
            ) : (
              <HiddenTotal isNotNumbers={isNotNumbers}>*****</HiddenTotal>
            )
          ) : (
            <ValueWrapper>
              <TotalText entering={FadeInDown} isNotNumbers={isNotNumbers}>
                {value}
              </TotalText>
              {hasMultiplier && (
                <MultiplierWrapper>
                  <MultiplierText>x{multiplierValue}</MultiplierText>
                </MultiplierWrapper>
              )}
            </ValueWrapper>
          )}
        </TouchableOpacity>
        <LabelText>{label}</LabelText>
      </Wrapper>
    );
  }
);
