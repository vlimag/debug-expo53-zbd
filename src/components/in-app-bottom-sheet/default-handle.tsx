import React from 'react';
import styled from 'styled-components/native';
import { colors, spacing } from '../../theme';

const Wrapper = styled.View`
  display: flex;
  align-items: center;
  margin-bottom: -1px;
  justify-content: center;
  padding: ${spacing.base * 2}px;
  border-top-left-radius: ${spacing.base * 2.5}px;
  border-top-right-radius: ${spacing.base * 2.5}px;
  background-color: ${({ theme, $customBG }) => $customBG || theme.colors.bottomSheetBackgroundColor};
`;

const InnerElement = styled.View`
  width: 50px;
  height: 5px;
  border-radius: 5px;
  background-color: ${colors.darkGray4};
`;

type Props = {
  customBG?: string;
};

export const DefaultHandler = ({ customBG }: Props) => {
  return (
    <Wrapper $customBG={customBG}>
      <InnerElement />
    </Wrapper>
  );
};
