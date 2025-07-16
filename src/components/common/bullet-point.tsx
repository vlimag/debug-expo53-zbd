import React from 'react';
import styled from 'styled-components/native';
import { colors, typo } from '../../theme';

const Wrapper = styled.View`
  display: flex;
  align-items: center;
  flex-direction: row;
`;

const Circle = styled.View`
  width: 8px;
  height: 8px;
  background-color: ${colors?.offBlack2};
  border-radius: 4px;
  margin-right: 5px;
`;

const StyledText = styled.Text`
  color: ${colors?.offBlack2};
  font-size: 14px;
  font-family: ${typo.main.regular};
`;

export const BulletPoint = ({ text }: { text: string }) => (
  <Wrapper>
    <Circle />
    <StyledText>{text}</StyledText>
  </Wrapper>
);
