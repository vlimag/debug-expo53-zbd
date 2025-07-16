import React from 'react';
import styled from 'styled-components/native';
import { ViewStyle } from 'react-native';
import { AnimatedTouchable } from '../../animated-touchable';
import { colors } from '../../../theme';

const Wrapper = styled(AnimatedTouchable)`
  height: 60px;
  width: 60px;
  border-radius: 4px;
  margin-bottom: ${({ $gutterBottom }) => `${$gutterBottom}px`};
  align-items: center;
  justify-content: center;
  background-color: ${colors.magicBlue};
`;

type IconButtonProps = {
  icon: React.ReactNode;
  testID?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
  gutterBottom?: number;
  onPress: (...args: Array<any>) => any;
};

export const IconButton = ({ icon, gutterBottom = 0, ...rest }: IconButtonProps) => (
  <Wrapper {...rest} $gutterBottom={gutterBottom}>
    {icon}
  </Wrapper>
);
