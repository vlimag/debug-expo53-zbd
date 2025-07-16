/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo } from 'react';
import { Platform } from 'react-native';
import { useTheme } from 'styled-components';

// Components
import { Icon } from '../../icon';
import {
  BtnText,
  IconWrapper,
  InnerWrapper,
  ContentWrapper,
  DisabledWrapper,
  TouchableWrapper,
  CustomIndicator,
  Image,
} from './styled';
import { AnimatedTouchable } from '../../animated-touchable';

// Types
import { ButtonProps, ButtonTypes } from '../../../types/components/atoms/button';

// Constants
import { getButtonTheme } from './theme';
import { PLATFORM_IOS } from '../../../constants/platform';

type ButtonTheme = {
  typeIconColor: string;
  typeLabelColor: string;
  typeBackgroundColor: string;
  typeBorderColor?: string;
  typeBorderRadius?: string;
};

export const Button: (...args: Array<any>) => any = memo(
  ({
    icon,
    type,
    label,
    image,
    testID,
    accessibilityLabel,
    iconType,
    iconRight,
    activeOpacity,
    onPress,
    isFluid,
    children,
    ImageRight,
    labelStyles,
    wrapperStyles,
    contentStyles,
    customLeftIcon,
    CustomTouchable,
    onPressDisabled,
    customBackground,
    customBorderRadius,
    isLoading = false,
    isDisabled = false,
    iconColor,
    style: rootStyle,
    iconSize = 22,
    iconPadding = 10,
  }: ButtonProps) => {
    const theme = useTheme();
    const Touchable = TouchableWrapper(CustomTouchable || AnimatedTouchable);

    const buttonTheme: ButtonTheme = getButtonTheme({
      type,
      theme,
      isDisabled,
    });
    const paddingStyles = {
      paddingVertical: 7,
      paddingHorizontal: 40,
      height: 48,
    };

    const IconComp = ({ shouldHide }: { shouldHide: boolean }) => (
      <IconWrapper $iconRight={iconRight} $iconPadding={iconPadding}>
        <Icon
          name={icon}
          color={shouldHide ? 'transparent' : iconColor || buttonTheme.typeIconColor}
          size={iconSize}
          type={iconType}
        />
      </IconWrapper>
    );
    const buttonComponent = (
      <Touchable
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        isFluid={isFluid}
        activeOpacity={activeOpacity || 0.85}
        style={[paddingStyles, wrapperStyles, rootStyle]}
        onPress={() => {
          if (!isDisabled && !isLoading) {
            onPress?.();
          } else if (isDisabled && !isLoading) {
            onPressDisabled?.();
          }
        }}
        typeBackgroundColor={customBackground || buttonTheme.typeBackgroundColor}
        typeBorderColor={buttonTheme.typeBorderColor}
        typeBorderRadius={customBorderRadius || buttonTheme.typeBorderRadius}
      >
        <InnerWrapper style={contentStyles}>
          {isLoading ? (
            <CustomIndicator
              color={iconColor || buttonTheme.typeIconColor}
              size={iconSize || (Platform.OS !== PLATFORM_IOS ? 22 : 24)}
            />
          ) : (
            <ContentWrapper style={contentStyles}>
              {customLeftIcon?.()}
              {!!icon && <IconComp shouldHide={!!iconRight} />}
              {image && <Image source={image} />}
              {label && (
                <BtnText typeLabelColor={buttonTheme.typeLabelColor} style={labelStyles}>
                  {label}
                </BtnText>
              )}
              {!!icon && <IconComp shouldHide={!iconRight} />}
              {ImageRight && ImageRight}
              {children}
            </ContentWrapper>
          )}
        </InnerWrapper>
      </Touchable>
    );

    if (isDisabled && ![ButtonTypes.MAGIC_GREEN_BUTTON, ButtonTypes.MAGIC_BLUE_BUTTON].includes(type)) {
      return <DisabledWrapper>{buttonComponent}</DisabledWrapper>;
    }

    return buttonComponent;
  }
);
