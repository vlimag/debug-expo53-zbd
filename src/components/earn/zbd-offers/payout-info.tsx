import React from 'react';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { Icon } from '../../icon';

// Constants
import { ICONS, REMIX } from '../../../constants/icons';

// Utils
import { addPlural } from '../../../utils/string';
import { formatDateTimeUserFriendly } from '../../../utils/datetime';

// Types
import { GoKartOfferRewardStatus } from '../../../types/earn/zbd-offers';

type PayoutInfoProps = {
  paymentStatus?: string | null;
  rewardStatus?: GoKartOfferRewardStatus | null;
  rewardPendingDays?: number | null;
  confirmedDate?: string | Date | null;
  rejectionReason?: string | null;
  reward?: number | null;
};

const IconWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.textPrimary};
  border-radius: 200px;
  margin-right: 4px;
  justify-content: center;
  align-items: center;
  height: 12px;
  width: 12px;
`;

const PayoutContainer = styled.View`
  padding: 4px 8px;
  margin-top: 4px;
  margin-left: -8px;
  flex-direction: row;
`;

const PayoutText = styled(PrimaryLabel)`
  font-size: 12px;
  margin-top: -3px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const IconComponent = ({ name }: { name: string }) => {
  const theme = useTheme();
  return (
    <IconWrapper>
      <Icon name={name} type={REMIX} size={10} color={theme.colors.background} />
    </IconWrapper>
  );
};

export const PayoutInfo: React.FC<PayoutInfoProps> = ({
  paymentStatus,
  rewardStatus,
  rewardPendingDays,
  confirmedDate,
  reward,
  rejectionReason,
}) => {
  if (!paymentStatus || !reward) return null;

  if (rewardStatus === GoKartOfferRewardStatus.Success && confirmedDate) {
    const dateObj = new Date(confirmedDate);
    const formattedDate = formatDateTimeUserFriendly(dateObj);
    return (
      <PayoutContainer>
        <IconComponent name={ICONS.RMX_CHECK} />
        <PayoutText>Paid {formattedDate}</PayoutText>
      </PayoutContainer>
    );
  }

  if (rewardStatus === GoKartOfferRewardStatus.Rejected) {
    return (
      <PayoutContainer>
        <IconComponent name={ICONS.RMX_CLOSE} />
        <PayoutText>Rejected. {rejectionReason}</PayoutText>
      </PayoutContainer>
    );
  }

  if (rewardPendingDays != null) {
    return (
      <PayoutContainer>
        <PayoutText>
          Rewards Pending. Confirms in {rewardPendingDays} {addPlural('day', rewardPendingDays)}
        </PayoutText>
      </PayoutContainer>
    );
  }

  return null;
};
