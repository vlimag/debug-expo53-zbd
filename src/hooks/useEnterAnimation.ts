import { useCallback, useEffect, useRef } from 'react';
import { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming, withDelay } from 'react-native-reanimated';

type Props = {
  top: number;
  onFinish: () => void;
  smallComponent: boolean;
  canStartAnimation: boolean;
};

/**
 * used in <TimeLeftCard />
 */
export const useEnterAnimation = ({ top, onFinish, smallComponent, canStartAnimation }: Props) => {
  const initialTop = useSharedValue(top - 20);
  const initialOpacity = useSharedValue(0);
  const hasRanAnimationRef = useRef(false);

  const enterAnimatedTop = useAnimatedStyle(() => ({
    top: initialTop.value,
  }));

  const enterAnimatedOpacity = useAnimatedStyle(() => ({
    opacity: initialOpacity.value,
  }));

  const handleOnFinish = useCallback(() => onFinish(), []);

  // animates opacity and top on mount once we have the component's width
  useEffect(() => {
    if (!hasRanAnimationRef.current && top !== -1 && canStartAnimation) {
      hasRanAnimationRef.current = true;
      initialTop.value = withDelay(
        500,
        withTiming(
          top,
          {
            easing: Easing.elastic(smallComponent ? 2 : 3),
            duration: 500,
          },
          (finished) => finished && runOnJS(handleOnFinish)()
        )
      );
      initialOpacity.value = withDelay(
        500,
        withTiming(1, {
          duration: 500,
        })
      );
    }
  }, [top, canStartAnimation]);

  return {
    enterAnimatedTop,
    enterAnimatedOpacity,
  };
};
