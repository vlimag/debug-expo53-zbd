import React, { ReactNode } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { ActivityIndicator } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import styled from 'styled-components/native';
import { CSSProperties } from 'styled-components';

// Components
import { AnimatedTouchable } from '../../animated-touchable';

// Constants
import { colors, typo } from '../../../theme';
import { RESIZE_COVER } from '../../../constants/image';

const Wrapper = styled(AnimatedTouchable)`
  height: 48px;
  border-radius: 8px;
  margin-bottom: ${({ $gutterBottom }) => `${$gutterBottom}px`};
  align-items: center;
  justify-content: center;
  background-color: ${({ disabled }) => (!disabled ? colors.magicBlue : colors?.lightGray5)};
  flex-direction: row;
  position: relative;
  overflow: hidden;
`;

const GradientWrapper = styled(LinearGradient)`
  height: 48px;
  border-radius: 4px;
  margin-bottom: ${({ $gutterBottom }) => `${$gutterBottom}px`};
  align-items: center;
  justify-content: center;
  flex-direction: row;
  width: 100%;
`;

const IconContainer = styled.View`
  margin-left: ${({ $marginLeft }) => ($marginLeft ? $marginLeft : 0)}px;
  margin-right: ${({ $marginRight }) => ($marginRight ? $marginRight : 0)}px;
`;

const StyledText = styled.Text`
  font-weight: 700;
  letter-spacing: 0.5px;
  color: ${({ $textColor }) => ($textColor ? $textColor : colors.white)};
  font-size: ${({ $textSize }) => $textSize || 16}px;
  line-height: ${({ $textSize }) => ($textSize || 16) * 1.5}px;
  font-family: ${typo.main.whyteBold};
`;

const LeftImage = styled(FastImage)`
  left: 0px;
  position: absolute;
  width: 49px;
  height: 100%;
`;

type ButtonProps = {
  disabled?: boolean;
  textSize?: number;
  loading?: boolean;
  text: string;
  style?: CSSProperties;
  textColor?: string;
  onPress: (...args: Array<any>) => any;
  leftImage?: string;
  testID?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  gutterBottom?: number;
  linearGradient?: [string, string];
  accessibilityLabel?: string;
};

export const Button = ({
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false,
  text,
  textColor,
  textSize,
  gutterBottom = 0,
  linearGradient,
  leftImage,
  accessibilityLabel,
  ...rest
}: ButtonProps) => {
  const renderContent = () => {
    if (loading) return <ActivityIndicator color={colors.offWhite} size={30} />;
    return (
      <>
        {leftIcon && <IconContainer $marginRight={8}>{leftIcon}</IconContainer>}
        <StyledText $textSize={textSize} $textColor={textColor} $disabled={disabled}>
          {text}
        </StyledText>
        {rightIcon && <IconContainer $marginLeft={5}>{rightIcon}</IconContainer>}
      </>
    );
  };

  return linearGradient ? (
    <Wrapper accessibilityLabel={accessibilityLabel} disabled={disabled} $gutterBottom={gutterBottom} {...rest}>
      <GradientWrapper
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 0,
        }}
        disabled={disabled}
        $gutterBottom={gutterBottom}
        colors={linearGradient}
        {...rest}
      >
        {renderContent()}
      </GradientWrapper>
    </Wrapper>
  ) : (
    <Wrapper
      accessibilityLabel={accessibilityLabel}
      disabled={loading || disabled}
      $gutterBottom={gutterBottom}
      {...rest}
    >
      {leftImage && <LeftImage source={leftImage} resizeMode={RESIZE_COVER} />}
      {renderContent()}
    </Wrapper>
  );
};
