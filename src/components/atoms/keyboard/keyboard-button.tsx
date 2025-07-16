import React, { useRef, useCallback, useMemo } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import TouchableRipple from 'react-native-material-ripple';
import { Animated } from 'react-native';
import { Icon } from '../../icon';
import { typo } from '../../../theme';

// Hooks
import { useScreen } from '../../../hooks/useScreen';

const ItemButton = styled(Animated.View)<{ customScale: number; $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth / 3}px;
  align-items: center;
  justify-content: center;
  height: ${({ customScale }) => responsiveHeight(customScale || 9)}px;
`;

const ButtonText = styled.Text`
  font-size: ${typo.size.large2}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme?.colors?.requestKeyboardText};
`;

type NumberKeyboardButtonProps = {
  action?: () => void;
  icon?: string;
  value?: string;
  customStyle?: any;
  customScale?: number;
  CustomTouchable?: any;
};

export const NumberKeyboardButton: React.FC<NumberKeyboardButtonProps> = React.memo(
  ({ action, icon, value, customStyle = {}, customScale = 9, CustomTouchable }) => {
    const { screenWidth } = useScreen();
    const theme = useTheme();
    const animated = useRef(new Animated.Value(1)).current;

    const onPressIn = useCallback(() => {
      Animated.spring(animated, {
        toValue: 0.75,
        useNativeDriver: true,
        friction: 12,
        tension: 100,
      }).start();
    }, [animated]);

    const onPressOut = useCallback(() => {
      Animated.spring(animated, {
        toValue: 1,
        useNativeDriver: true,
        friction: 12,
        tension: 400,
      }).start();
    }, [animated]);

    const animationStyles = useMemo(
      () => ({
        transform: [{ scale: animated }],
      }),
      [animated]
    );

    const Touchable = CustomTouchable || TouchableRipple;

    return (
      <Touchable
        testID={`keyboard-key-${value}`}
        accessibilityLabel={`keyboard-key-${value}`}
        activeOpacity={0.8}
        style={[animationStyles, customStyle]}
        onPress={action}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        rippleColor={theme?.colors?.requestKeyboardRipple}
      >
        <ItemButton $screenWidth={screenWidth} customScale={customScale}>
          {icon ? (
            <Icon size={25} type="remix" name={icon} color={theme?.colors?.requestKeyboardIcon} />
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
