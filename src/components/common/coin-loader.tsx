import React, { useEffect, useRef, useState } from 'react';
import Animated, { FadeOut, FadeIn } from 'react-native-reanimated';
import styled from 'styled-components/native';

// Assets
import CoinLoaderFrame from '../../assets/images/coin-loader/frame.png';
import CoinLoader1 from '../../assets/images/coin-loader/coin-loader-1.png';
import CoinLoader2 from '../../assets/images/coin-loader/coin-loader-2.png';
import CoinLoader3 from '../../assets/images/coin-loader/coin-loader-3.png';

// Constants
import { RESIZE_CONTAIN } from '../../constants/image';
import { typo } from '../../theme';
import { COIN_LOADER_WRAPPER } from '../../constants/tests';

const Wrapper = styled.View`
  align-items: center;
  margin-top: 20px;
  margin-bottom: 70px;
  margin-top: ${({ $marginTop }) => $marginTop}px;
`;

const Loading = styled.Text`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.regular};
  line-height: 22px;
  text-align: center;
  margin-bottom: 5px;
  color: ${({ theme }) => theme.colors.feedbackText};
`;

const InnerWrapper = styled.View`
  position: relative;
  transform: translateX(-77px);
`;

const AnimatedImage = styled(Animated.Image)`
  width: 154px;
  height: 50px;
  top: 0px;
  left: 0px;
  position: absolute;
`;

type Props = {
  marginTop?: number;
  onCycleCompleted?: () => void;
};
const imagesToRotate = [CoinLoader1, CoinLoader2, CoinLoader3];
const ANIMATION_SPEED = 200;
const AMOUNT_OF_CYCLES = 1;

export function CoinLoader({ onCycleCompleted, marginTop = 0 }: Props) {
  const [data, setData] = useState({
    direction: 'right',
    index: -1,
  });
  const [calledOnCycleCompleted, setCalledOnCycleCompleted] = useState(false);
  const wentLeftRef = useRef(0);

  useEffect(() => {
    if (!calledOnCycleCompleted && onCycleCompleted && data.index === -1 && wentLeftRef.current >= AMOUNT_OF_CYCLES) {
      onCycleCompleted();
      setCalledOnCycleCompleted(true);
    }
  }, [data]);

  useEffect(() => {
    let timeout;

    const animate = () => {
      setData(({ index, direction }) => {
        const newDirection = index === 2 ? 'left' : index === -1 ? 'right' : direction;
        const newIndex = index === 2 ? 1 : index + (newDirection === 'right' ? 1 : -1);

        if (direction === 'right' && newDirection === 'left') {
          wentLeftRef.current += 1;
        }

        timeout = setTimeout(() => animate(), ANIMATION_SPEED);
        return {
          index: newIndex,
          direction: newDirection,
        };
      });
    };

    timeout = setTimeout(() => animate(), ANIMATION_SPEED);
    return () => clearTimeout(timeout);
  }, []);
  const { index } = data;
  return (
    <Wrapper $marginTop={marginTop} testID={COIN_LOADER_WRAPPER}>
      <Loading>Loading...</Loading>
      <InnerWrapper>
        <AnimatedImage source={CoinLoaderFrame} resizeMode={RESIZE_CONTAIN} />
        {(index === 0 || index === 1 || index === 2) && (
          <AnimatedImage entering={FadeIn} exiting={FadeOut} source={imagesToRotate[0]} resizeMode={RESIZE_CONTAIN} />
        )}
        {(index === 1 || index === 2) && (
          <AnimatedImage entering={FadeIn} exiting={FadeOut} source={imagesToRotate[1]} resizeMode={RESIZE_CONTAIN} />
        )}
        {index === 2 && (
          <AnimatedImage
            entering={FadeIn}
            exiting={FadeOut.delay(150)}
            source={imagesToRotate[2]}
            resizeMode={RESIZE_CONTAIN}
          />
        )}
      </InnerWrapper>
    </Wrapper>
  );
}
