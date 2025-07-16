import React, { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

// Constants
import { colors } from '../../theme';

const Container = styled.View<{ $width: number }>`
  background-color: ${colors.white};
  overflow: hidden;
  border-radius: 20px;
  width: ${({ $width }) => $width}px;
  flex-direction: row;
  position: relative;
`;

const SwitchOption = styled.TouchableOpacity`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 10px;
`;

const ActiveBg = styled(Animated.View)<{ $width: number }>`
  position: absolute;
  height: 100%;
  border-radius: 20px;
  background-color: ${colors.lime};
  width: ${({ $width }) => $width}px;
`;

const SwitchText = styled.Text`
  color: ${colors.dark};
`;

export const Switch = ({
  width = 300,
  options,
  onActiveChange,
  initialActive = 0,
}: {
  width?: number;
  options: string[];
  onActiveChange?: (option: string) => void;
  initialActive?: number;
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(initialActive);
  const activeBgLeft = useSharedValue(0);
  useEffect(() => {
    if (initialActive && options.length) {
      activeBgLeft.value = withTiming(initialActive * (width / options.length), {
        duration: 500,
        easing: Easing.in(Easing.elastic(1.25)),
      });
    }
  }, [initialActive]);

  const updateActiveSection = (index, width) => {
    if (activeIndex === index) return;
    onActiveChange?.(options[index]);
    setActiveIndex(index);
    activeBgLeft.value = withTiming(index * width, {
      duration: 500,
      easing: Easing.in(Easing.elastic(1.25)),
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    left: activeBgLeft.value,
  }));
  if (!options) return;
  return (
    <Container $width={width}>
      <ActiveBg style={animatedStyle} $width={width / options.length} />
      {options.map((text, index) => (
        <SwitchOption key={text} onPress={() => updateActiveSection(index, width / options.length)}>
          <SwitchText>{text}</SwitchText>
        </SwitchOption>
      ))}
    </Container>
  );
};
