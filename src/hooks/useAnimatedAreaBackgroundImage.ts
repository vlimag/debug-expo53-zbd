import { useEffect, useRef, useState } from 'react';
import { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';

export const useAnimatedAreaBackgroundImage = () => {
  const progressRotateX = useSharedValue(40);
  const progressRotateY = useSharedValue(20);

  const reverseRef = useRef(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    progressRotateX.value = withTiming(reverseRef.current ? 40 : 0, {
      duration: 3000,
      easing: Easing.inOut(Easing.ease),
    });

    progressRotateY.value = withTiming(reverseRef.current ? 20 : 0, {
      duration: 3000,
      easing: Easing.inOut(Easing.ease),
    });

    setTimeout(() => {
      reverseRef.current = !reverseRef.current;
      progressRotateX.value = reverseRef.current ? 0 : 40;
      progressRotateY.value = reverseRef.current ? 0 : 20;
      setKey((key) => key + 1);
    }, 3000);
  }, [key]);

  const areaProps = useAnimatedProps(() => ({
    transform: [{ rotateX: `${progressRotateX.value}deg` }, { rotateY: `${progressRotateY.value}deg` }],
  }));

  return { areaProps, key };
};
