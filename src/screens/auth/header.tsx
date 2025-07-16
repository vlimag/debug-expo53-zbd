/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo } from 'react';
import styled from 'styled-components/native';
import { typo } from '../../theme';

const StyledHeader = styled.Text`
  font-size: ${({ $size }) => ($size === 'small' ? '14px' : '32px')};
  color: white;
  font-family: ${typo.main.whyteSuper};
  letter-spacing: 1px;
  text-align: center;
  margin-bottom: ${({ $gutterBottom }) => `${$gutterBottom}px`};
`;

type HeaderProps = {
  children: string;
  gutterBottom?: number;
  size?: 'small' | 'large';
};
// This can be moved out of auth folder if other screens use it
export const Header = memo(
  ({ children, gutterBottom = 33, size = 'small' }: HeaderProps) => {
    return (
      <StyledHeader $gutterBottom={gutterBottom} $size={size}>
        {children}
      </StyledHeader>
    );
  },
  (prevProps, nextProps) => prevProps.children === nextProps.children
);
