import React from 'react';
import { ActivityIndicator, TextStyle, View, ViewStyle } from 'react-native';
import styled, { css } from 'styled-components/native';

// Components
import { Icon } from '../../icon';
import { AnimatedTouchable } from '../../animated-touchable';

// Constants
import { typo, colors, spacing } from '../../../theme';
import { RESIZE_COVER } from '../../../constants/image';

const AnimatedTouchableBase = styled(AnimatedTouchable)`
  flex-direction: row;
  background-color: ${({ $bg }) => ($bg ? $bg : colors.lime)};
  padding: ${({ $padding }) => ($padding ? $padding : spacing.base)}px;
  border-radius: 20px;
  width: ${({ $width }) => ($width ? $width : 160)}${({ $width }) => (typeof $width === 'string' ? '' : 'px')};
  justify-content: center;
  border: 1px solid ${colors.black};
  gap: ${spacing.base}px;
  align-items: center;
  ${({ $height }) =>
    $height &&
    css`
      height: ${$height}px;
    `};
`;

const NonTouchableWrapper = styled(View)`
  flex-direction: row;
  background-color: ${({ $bg }) => ($bg ? $bg : colors.lime)};
  padding: ${({ $padding }) => ($padding ? $padding : spacing.base)}px;
  border-radius: 20px;
  width: ${({ $width }) => ($width ? $width : 160)}${({ $width }) => (typeof $width === 'string' ? '' : 'px')};
  justify-content: center;
  border: 1px solid ${colors.black};
  gap: ${spacing.base}px;
  align-items: center;
  ${({ $height }) =>
    $height &&
    css`
      height: ${$height}px;
    `};
`;

const Label = styled.Text<{ $color: string }>`
  font-family: ${typo.main.whyteRegular};
  color: ${({ $color }) => $color || colors.black};
  font-size: ${typo.size.middle}px;
  line-height: ${typo.size.medium3}px;
`;

const IconWrapper = styled.View<{ $iconBg: boolean }>`
  border: 1px solid ${colors.black};
  background-color: ${({ $iconBg }) => ($iconBg ? $iconBg : colors.white)};
  border-radius: 20px;
  width: 20px;
  justify-content: center;
  align-items: center;
  height: 20px;
`;

const ImageIcon = styled.Image`
  width: 20px;
  height: 20px;
`;

type MagicButtonProps = {
  onPress?: (...args: Array<any>) => any;
  label?: string | React.ReactNode;
  iconName?: string;
  iconType?: string;
  iconSize?: number;
  isLoading?: boolean;
  iconLeft?: boolean;
  width?: number | string;
  height?: number;
  bg?: string;
  leftImage?: string;
  iconBg?: string;
  disableOpacity?: boolean;
  padding?: number;
  labelColor?: string;
  wrapperStyle?: ViewStyle;
  labelStyle?: TextStyle;
};

const Wrapper = ({ onPress, disabled, children, ...props }) => {
  if (!onPress) {
    return (
      <NonTouchableWrapper $disableOpacity={disabled} {...props}>
        {children}
      </NonTouchableWrapper>
    );
  }
  return (
    <AnimatedTouchableBase onPress={onPress} {...props}>
      {children}
    </AnimatedTouchableBase>
  );
};

export const MagicButton = ({
  onPress,
  label,
  iconName,
  iconLeft,
  iconType,
  iconSize,
  isLoading,
  leftImage,
  width,
  height,
  bg,
  iconBg,
  disableOpacity,
  padding,
  labelColor,
  wrapperStyle = {},
  labelStyle = {},
}: MagicButtonProps) => {
  if (isLoading)
    return (
      <Wrapper $width={width} $height={height} $bg={bg} $padding={padding} onPress={undefined} disabled={false}>
        <ActivityIndicator />
      </Wrapper>
    );
  return (
    <Wrapper
      style={wrapperStyle}
      disabled={disableOpacity}
      onPress={onPress}
      $width={width}
      $height={height}
      $bg={bg}
      $padding={padding}
    >
      {leftImage && <ImageIcon source={leftImage} resizeImage={RESIZE_COVER} />}
      {label && (
        <Label $color={labelColor} style={labelStyle}>
          {label}
        </Label>
      )}
      {iconName && !iconLeft && (
        <IconWrapper $iconBg={iconBg}>
          <Icon type={iconType} name={iconName} size={iconSize} />
        </IconWrapper>
      )}
    </Wrapper>
  );
};
