import React, { memo, useCallback, useMemo, useRef } from 'react';
import { Animated, TouchableOpacity } from 'react-native';

export type AnimatedTouchableProps = {
  children?: any;
  onPress?: (...args: Array<any>) => any;
  activeOpacity?: number;
  style?: any;
  hitSlop?: any;
  testID?: string;
  accessibilityLabel?: string;
  noScale?: boolean;
  disabled?: boolean;
};

export const AnimatedTouchable: React.FC<AnimatedTouchableProps> = memo(
  ({ children, onPress, activeOpacity, style, hitSlop, testID, accessibilityLabel, noScale, disabled }) => {
    const animated = useRef(new Animated.Value(1)).current;

    const onPressIn = useCallback(() => {
      Animated.spring(animated, {
        toValue: 0.9,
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

    const styles = useMemo(
      () => [
        {
          transform: [
            {
              scale: animated,
            },
          ],
        },
        style,
      ],
      [animated, style]
    );

    return (
      <TouchableOpacity
        activeOpacity={activeOpacity || 0.9}
        onPressIn={noScale ? undefined : onPressIn}
        onPressOut={noScale ? undefined : onPressOut}
        onPress={disabled ? undefined : onPress}
        style={styles}
        hitSlop={hitSlop}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </TouchableOpacity>
    );
  }
);
