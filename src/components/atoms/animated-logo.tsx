import FastImage, { ImageStyle, Source } from '@d11/react-native-fast-image';
import { animated, config, useSpring } from '@react-spring/native';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { StyleProp } from 'react-native';
import { useTheme } from 'styled-components';

// Constants
import { DARK_THEME } from '../../constants/themes';

type AnimatedLogoProps = {
  startAnimation: boolean;
  assetDark: Source;
  assetLight: Source;
  assetStyle: StyleProp<ImageStyle>;
};

const AnimatedLogoComponent = ({
  startAnimation,
  assetDark,
  assetLight,
  assetStyle,
}: AnimatedLogoProps) => {
  const theme = useTheme();
  const [animationStep, setAnimationStep] = useState(0);

  const logoSource = useMemo(
    () => (theme.type === DARK_THEME ? assetDark : assetLight),
    [theme.type],
  );

  useEffect(() => {
    if (startAnimation) setAnimationStep(1);
  }, [startAnimation]);

  const logoAnimationOne = useMemo(
    () => ({
      from: {
        rotate: 0,
        scale: 1,
      },
      to: {
        rotate: -270,
        scale: 0.8,
      },
      onChange: async (val: { value: { rotate: number } }) => {
        if (val.value.rotate < -260) {
          setAnimationStep(2);
        }
      },
      config: { duration: 2000 },
      reset: true,
    }),
    [],
  );

  const logoAnimationTwo = useMemo(
    () => ({
      from: {
        rotate: -180,
        scale: 0.8,
      },
      to: {
        rotate: 3600,
        scale: 1,
      },
      config: config.wobbly,
      onRest: () => {
        setTimeout(() => setAnimationStep(1), 3000);
      },
    }),
    [],
  );

  const logoStyle = useSpring(
    animationStep === 0
      ? { rotate: 0, scale: 1 }
      : animationStep === 1
      ? logoAnimationOne
      : logoAnimationTwo,
  );

  const viewStyleMemo = useMemo(
    () => ({
      transform: [
        {
          rotate: logoStyle.rotate.to((val) => `${val}deg`),
        },
        { scale: logoStyle.scale },
      ],
    }),
    [logoStyle],
  );

  return (
    <animated.View style={viewStyleMemo}>
      <FastImage style={assetStyle} source={logoSource} />
    </animated.View>
  );
};

export const AnimatedLogo = memo(AnimatedLogoComponent);
