/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';

// Selectors
import { selectTheme } from '../../selectors/theme';

// Constants
import { colors } from '../../theme';

type Props = {
  checked: Record<string, any>;
  onToggle: (...args: Array<any>) => any;
};
const OuterCircle = styled.TouchableOpacity`
  height: 20px;
  width: 20px;
  border-radius: 12px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.textInputBorder3};
  align-items: center;
  justify-content: center;
`;

const InnerCircle = styled.View`
  height: 12px;
  width: 12px;
  border-radius: 6px;
  background-color: ${colors.magicBlue};
`;

export const RadioCheckbox = ({ checked, onToggle }: Props) => {
  const theme: Record<string, any> = useSelector(selectTheme);
  return (
    <OuterCircle theme={theme} onPress={onToggle}>
      {checked && <InnerCircle />}
    </OuterCircle>
  );
};
