import React, { ReactNode } from 'react';
import styled from 'styled-components/native';

// Components
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Constants
import { colors, typo } from '../theme';

const CardWrapper = styled.View`
  background-color: ${colors.magicBlue};
  border-radius: 6px;
  padding: 0px 8px 4px;
  width: 106px;
  gap: 6px;
  align-items: center;
  justify-content: center;
  height: 100%;
`;

const DescriptionLabel = styled(PrimaryLabel)`
  font-size: 11px;
  line-height: 12px;
  text-align: center;
  font-family: ${typo.main.whyteBold};
  color: ${colors.white};
`;

const ImageWrapper = styled.View`
  margin-top: -8px;
`;

export const SmallCard = ({ image, text }: { image: ReactNode; text: string }) => {
  return (
    <CardWrapper>
      <ImageWrapper>{image}</ImageWrapper>
      <DescriptionLabel>{text}</DescriptionLabel>
    </CardWrapper>
  );
};
