import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

// Constants
import { colors, typo } from '../../theme';
import { SWITCH_WITH_ICON_OPTION_ICON } from '../../constants/tests';

// Components
import { Icon } from '../icon';

const gap = 6;

const Container = styled.View<{ $width: number }>`
  overflow: hidden;
  border-radius: 20px;
  width: ${({ $width }) => $width}px;
  flex-direction: row;
  position: relative;
  gap: ${gap}px;
`;

const SwitchOption = styled.TouchableOpacity<{ $active: boolean }>`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 6px 0;
  flex-flow: row;
  gap: 6px;
  border: ${({ theme, $active }) => `1px solid ${$active ? 'transparent' : theme.colors.textPrimary}`};
  border-radius: 20px;
`;

const ActiveBg = styled(Animated.View)<{ $width: number }>`
  position: absolute;
  height: 100%;
  border-radius: 20px;
  background-color: ${colors.magicBlue};
  width: ${({ $width }) => $width}px;
`;

const SwitchText = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) => ($active ? colors.white : theme.colors.textPrimary)};
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.tiny}px;
`;

export const SwitchWithIcon = ({
  width = 300,
  options,
  onActiveChange,
  initialActive,
}: {
  width?: number;
  options: { label?: string; value: string; icon?: string; iconType?: string }[];
  onActiveChange?: (value: string) => void;
  initialActive?: string;
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(
    options?.findIndex((option) => option.value === initialActive) || 0
  );
  const activeBgLeft = useSharedValue(0);

  useEffect(() => {
    const activeIdx = options?.findIndex((option) => option.value === initialActive) || 0;
    if (activeIndex === activeIdx) return;
    if (activeIdx && options.length) {
      activeBgLeft.value = withTiming(activeIdx * (width / options.length), {
        duration: 500,
        easing: Easing.in(Easing.elastic(1.25)),
      });
    }
  }, [initialActive, options]);

  const updateActiveSection = (index) => {
    if (activeIndex === index) return;
    onActiveChange?.(options[index]?.value);
    setActiveIndex(index);
    activeBgLeft.value = withTiming(index * (width / options.length), {
      duration: 500,
      easing: Easing.in(Easing.elastic(1.25)),
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    left: activeBgLeft.value,
  }));
  const theme = useTheme();
  if (!options) return;
  return (
    <Container $width={width}>
      <ActiveBg style={animatedStyle} $width={(width - options.length * gap) / options.length} />
      {options.map((option, index) => (
        <SwitchOption $active={activeIndex === index} key={index} onPress={() => updateActiveSection(index)}>
          {option.icon && (
            <Icon
              name={option.icon}
              type={option.iconType}
              color={activeIndex === index ? colors.white : theme.colors.textPrimary}
              size={14}
              // @ts-expect-error 2322
              testID={`${SWITCH_WITH_ICON_OPTION_ICON}-${index}`}
            />
          )}
          <SwitchText $active={activeIndex === index}>{option.label}</SwitchText>
        </SwitchOption>
      ))}
    </Container>
  );
};
