import React, { memo, useMemo } from 'react';
import styled from 'styled-components/native';

// Components
import { Icon } from '../../icon';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';

// Constants
import { colors, spacing, typo } from '../../../theme';
import { ICONS, REMIX } from '../../../constants/icons';
import { CUSTOM_OFFER_CARD_WRAPPER } from '../../../constants/tests';

// Types
import { CustomOfferStatuses } from '../../../types/launch-data';

const CardWrapper = styled.View<{ $paddingTop: number }>`
  position: relative;
  overflow: visible;
  padding-top: ${({ $paddingTop }) => $paddingTop}px;
`;

const StatusContainer = styled.View`
  position: absolute;
  flex-direction: row;
  top: 0;
  left: ${spacing.base * 2}px;
  height: ${spacing.base * 2}px;
  background-color: ${colors.red3};
  border-radius: 50px;
  justify-content: center;
  align-items: center;
  padding: 0 ${spacing.base}px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.nano}px;
  color: ${colors.white};
  margin-left: 4px;
`;

type SmallCardProps = {
  status: string;
  children: React.ReactNode;
};

export const CustomOfferStatus = memo(({ status, children }: SmallCardProps) => {
  const hideStatus = useMemo(
    () => status !== CustomOfferStatuses.Bonus && status !== CustomOfferStatuses.Started,
    [status]
  );
  return (
    <CardWrapper $paddingTop={hideStatus ? 0 : spacing.base} testID={CUSTOM_OFFER_CARD_WRAPPER}>
      {children}
      {hideStatus ? null : (
        <StatusContainer>
          <Icon name={ICONS.RMX_CLOCK_FILLED} type={REMIX} size={11} color={colors.white} />
          <Description>In Progress</Description>
        </StatusContainer>
      )}
    </CardWrapper>
  );
});
