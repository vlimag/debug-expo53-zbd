import React, { forwardRef, useState } from 'react';
import styled, { css } from 'styled-components/native';
import { typo, colors } from '../../../theme';
import { InputProps } from './types';
import { Icon } from '../../icon';
import { ICONS, REMIX } from '../../../constants/icons';

const Wrapper = styled.View`
  ${({ $gutterBottom }) =>
    $gutterBottom &&
    css`
      margin-bottom: ${$gutterBottom}px;
    `};
  position: relative;
`;

const StyledInput = styled.TextInput`
  height: 48px;
  border: 1px;
  border-style: solid;
  border-radius: 4px;
  border-color: ${({ error }) => (error ? '#FF3103' : '#595a67')};
  color: white;
  padding: 0px 15px;
  padding-left: ${({ iconLeft }) => (iconLeft ? 42 : 15)}px;
  font-family: ${typo.main.whyteRegular};
  font-size: 14px;
`;

const Inidcator = styled.View`
  position: absolute;
  height: 13px;
  width: 13px;
  border-radius: 8px;
  top: 17px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ $status }) => ($status === 'valid' ? colors.green2 : colors.red2)};
`;

const LeftIcon = styled.View`
  position: absolute;
  border-radius: 8px;
  top: 14px;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const RightIcon = styled.TouchableOpacity`
  position: absolute;
  border-radius: 8px;
  top: 14px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ShowPasswordContainer = styled.TouchableOpacity`
  position: absolute;
  top: 17px;
  right: 12px;
  z-index: 1;
`;

export const Input = forwardRef(
  (
    {
      showPasswordActive,
      iconLeft,
      iconRight,
      onPressRight,
      rightIconType,
      testID,
      accessibilityLabel,
      type = 'regular',
      value,
      gutterBottom,
      status = null,
      theme,
      onShowPasswordPress,
      ...rest
    }: InputProps,
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
      <Wrapper $gutterBottom={gutterBottom}>
        {showPasswordActive && (
          <ShowPasswordContainer onPress={() => setShowPassword(!showPassword)}>
            <Icon name={showPassword ? ICONS.RMX_EYE_OFF : ICONS.RMX_EYE} color="white" type={REMIX} size={16} />
          </ShowPasswordContainer>
        )}
        {!showPasswordActive && status && (
          <Inidcator $status={status}>
            <Icon
              name={status === 'valid' ? ICONS.RMX_CHECK : ICONS.RMX_CLOSE}
              color={colors.blackBlue}
              type={REMIX}
              size={8}
            />
          </Inidcator>
        )}
        {!!iconLeft && (
          <LeftIcon $status={status}>
            <Icon name={iconLeft} color={theme?.colors.textPrimary ?? colors.white} type={REMIX} size={20} />
          </LeftIcon>
        )}
        <StyledInput
          value={value}
          ref={ref}
          testID={testID}
          accessibilityLabel={accessibilityLabel}
          iconLeft={!!iconLeft}
          placeholderTextColor={colors.darkGray3}
          secureTextEntry={!showPassword && type === 'password'}
          {...rest}
        />
        {!!iconRight && (
          <RightIcon $status={status} activeOpacity={1} onPress={() => onPressRight?.()}>
            <Icon name={iconRight} color={colors.lightGray} type={rightIconType} size={20} />
          </RightIcon>
        )}
      </Wrapper>
    );
  }
);
