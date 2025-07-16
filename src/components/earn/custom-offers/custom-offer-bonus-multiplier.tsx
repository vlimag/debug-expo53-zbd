import React, { memo } from 'react';
import styled from 'styled-components/native';

// Constants
import { colors, spacing, typo } from '../../../theme';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';

// Types
import { CustomOfferStatuses, CustomOffersType } from '../../../types/launch-data';

const CardWrapper = styled.View<{ $paddingTop: number }>`
  position: relative;
  overflow: visible;
`;

const StatusContainer = styled.View`
  position: absolute;
  flex-direction: row;
  top: -${spacing.base}px;
  left: -${spacing.base}px;
  height: ${spacing.base * 2}px;
  background-color: ${colors.red3};
  border-radius: 50px;
  justify-content: center;
  align-items: center;
  padding: 4px;
  height: 20px;
  width: 20px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.nano}px;
  color: ${colors.white};
  margin-top: -1px;
`;

type localImage = {
  localImage?: string;
};

type SmallCardProps = {
  offer: Partial<CustomOffersType & localImage>;
  children: React.ReactNode;
};

export const CustomOfferMultiplier = memo(({ offer, children }: SmallCardProps) => (
  <CardWrapper $paddingTop={true ? 0 : spacing.base}>
    {children}
    {!!offer?.bonus_multiplier && offer.status === CustomOfferStatuses.Bonus && (
      <StatusContainer>
        <Description>{`${offer.bonus_multiplier}x`}</Description>
      </StatusContainer>
    )}
  </CardWrapper>
));
