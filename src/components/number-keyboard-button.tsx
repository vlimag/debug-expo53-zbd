import React, { useCallback, useMemo, useRef } from 'react';
import { Animated } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import TouchableRipple from 'react-native-material-ripple';
import styled, { useTheme } from 'styled-components/native';
import { Icon } from './icon';
import { typo } from '../theme';

// Hooks
import { useScreen } from '../hooks/useScreen';

const ItemButton = styled(Animated.View)<{ customScale: number; customStyle: any; $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth / 3}px;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.requestKeyboardBackground};
  height: ${({ customScale }) => responsiveHeight(customScale || 11)}px;
  ${({ customStyle }) => customStyle && customStyle};
`;

const ButtonText = styled.Text`
  font-size: ${typo.size.largeResponsive}px;
  font-family: ${typo.main.bold};
  color: ${({ theme }) => theme.colors.requestKeyboardText};
`;

export type NumberKeyboardButtonProps = {
  action?: () => void;
  icon?: string;
  value?: string;
  customStyle?: any;
  customScale?: number;
  CustomTouchable?: any;
};

export const NumberKeyboardButton: React.FC<NumberKeyboardButtonProps> = React.memo(
  ({ action, icon, value, customStyle = {}, customScale = 11, CustomTouchable }) => {
    const { screenWidth } = useScreen();
    const theme = useTheme();
    const animated = useRef(new Animated.Value(1)).current;

    const onPressIn = useCallback(() => {
      if (!CustomTouchable) {
        Animated.spring(animated, {
          toValue: 0.75,
          useNativeDriver: false,
          friction: 12,
          tension: 100,
        }).start();
      }
    }, [CustomTouchable]);

    const onPressOut = useCallback(() => {
      if (!CustomTouchable) {
        Animated.spring(animated, {
          toValue: 1,
          useNativeDriver: false,
          friction: 12,
          tension: 400,
        }).start();
      }
    }, [CustomTouchable]);

    const animationStyles = useMemo(
      () => ({
        transform: [
          {
            scale: animated,
          },
        ],
      }),
      [animated]
    );

    const Touchable = CustomTouchable || TouchableRipple;

    return (
      <Touchable
        testID={`keyboard-key-${value}`}
        activeOpacity={0.8}
        style={[animationStyles]}
        onPress={action}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        rippleColor={theme.colors.requestKeyboardRipple}
      >
        <ItemButton $screenWidth={screenWidth} customScale={customScale} customStyle={customStyle}>
          {icon ? (
            <Icon size={20} name={icon} color={theme.colors.requestKeyboardIcon} />
          ) : (
            <ButtonText>{value}</ButtonText>
          )}
        </ItemButton>
      </Touchable>
    );
  },
  (prevProps, nextProps) =>
    prevProps.value === nextProps.value &&
    prevProps.icon === nextProps.icon &&
    prevProps.customStyle === nextProps.customStyle &&
    prevProps.customScale === nextProps.customScale &&
    prevProps.CustomTouchable === nextProps.CustomTouchable
);
