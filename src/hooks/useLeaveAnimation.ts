import { useState, useCallback, useEffect, useRef } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  runOnJS,
  Easing,
  withRepeat,
} from 'react-native-reanimated';

type Props = {
  timeEnded: boolean;
  onFinish: () => void;
  cardHeight: number;
  finalWidth: number;
  initialTop: number;
};

/**
 * used in <TimeLeftCard />
 */
export const useLeaveAnimation = ({ timeEnded, onFinish, cardHeight, finalWidth, initialTop }: Props) => {
  const [animateWidth, setAnimateWidth] = useState(false);
  const setFinalWidthRef = useRef(false);
  const setInitialTopRef = useRef(false);

  const opacity = useSharedValue(timeEnded ? 0 : 1);
  const initialWidth = useSharedValue(-1);
  const top = useSharedValue(initialTop);
  const parentOpacity = useSharedValue(1);
  const iconLeftOffset = useSharedValue(0);

  const leaveAnimatedTextOpacity = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const leaveAnimatedWidth = useAnimatedStyle(() => ({ width: initialWidth.value }));

  const leaveAnimatedTop = useAnimatedStyle(() => ({ top: top.value }));

  const leaveAnimatedWrapperOpacity = useAnimatedStyle(() => ({
    opacity: parentOpacity.value,
  }));

  const leaveIconOffsetLeft = useAnimatedStyle(() => ({ left: iconLeftOffset.value }));

  // set top once we have it
  useEffect(() => {
    if (!setInitialTopRef.current && initialTop !== -1) {
      setInitialTopRef.current = true;
      top.value = initialTop;
    }
  }, [initialTop]);

  // set final initial width once we have it
  useEffect(() => {
    if (!setFinalWidthRef.current && finalWidth !== -1) {
      setFinalWidthRef.current = true;
      initialWidth.value = Math.floor(finalWidth);
    }
  }, [finalWidth]);

  const onAnimationEnd = useCallback(() => timeEnded && onFinish && onFinish(), [timeEnded, onFinish]);

  const onAnimationEndAnimateWidth = useCallback(() => timeEnded && setAnimateWidth(true), [timeEnded]);

  // animates opacity when the time has ended
  useEffect(() => {
    opacity.value = withDelay(
      500,
      withTiming(
        timeEnded ? 0 : 1,
        {
          duration: 1000,
        },
        // tell parent component time finished
        // https://docs.swmansion.com/react-native-reanimated/docs/threading/runOnJS/
        () => runOnJS(onAnimationEndAnimateWidth)()
      )
    );
  }, [timeEnded]);

  // animates width when the time has ended
  useEffect(() => {
    if (animateWidth) {
      iconLeftOffset.value = withTiming(-1, {
        duration: 200,
      });

      initialWidth.value = withTiming(cardHeight, {
        duration: 600,
        easing: Easing.back(4.9),
      });

      top.value = withDelay(
        500,
        withRepeat(
          withTiming(-60, { easing: Easing.inOut(Easing.quad) }),
          2,
          true,
          (finished) => finished && runOnJS(onAnimationEnd)()
        )
      );
      parentOpacity.value = withDelay(900, withTiming(0, { duration: 200 }));
    }
  }, [animateWidth]);

  return {
    leaveAnimatedTextOpacity,
    leaveAnimatedWidth,
    leaveAnimatedTop,
    leaveAnimatedWrapperOpacity,
    leaveIconOffsetLeft: animateWidth ? leaveIconOffsetLeft : undefined,
  };
};
