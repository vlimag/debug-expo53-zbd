import React from 'react';
import styled from 'styled-components/native';

// Constants
import { colors, spacing, typo } from '../theme';

const Wrapper = styled.View`
  background-color: ${colors.pink};
  padding: 22px 35px 22px 35px;
  align-items: center;
  justify-content: center;
`;

const Title = styled.Text`
  font-size: ${typo.size.medium2}px;
  font-family: ${typo.main.whyteSuper};
  color: ${colors.dark};
  text-transform: uppercase;
  margin-bottom: ${spacing.base}px;
`;

const Description = styled.Text`
  text-align: center;
  font-size: ${typo.size.middle}px;
  line-height: 17px;
  color: ${colors.dark};
`;

export const ServiceInterruption = () => {
  return (
    <Wrapper>
      <Title>Service interruption</Title>
      <Description>
        Some features may not be available at this time.{'\n'}Please restart your app or try again later.
      </Description>
    </Wrapper>
  );
};
