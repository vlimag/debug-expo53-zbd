import React, { memo, useMemo } from 'react';
import TouchableRipple from 'react-native-material-ripple';
import styled, { useTheme } from 'styled-components/native';

// Utils
import { formatSats } from '../utils/amounts';
import { formatFromNow, formatRemainingTime, todayIsAfter } from '../utils/datetime';
import { addPlural } from '../utils/string';
import { getEarnActivityListItemTestId, getOfferwallLogo } from '../utils/earn-activity';

// Constants
import { colors, typo, vars, spacing } from '../theme';
import { OFFERS_ACTIVITY_STATUS_MAP, OffersActivityStatusEnum } from '../constants/offers-activity';

// Components
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Assets
import approvedImg from '../assets/images/approved.png';
import pendingImg from '../assets/images/pending.png';
import rejectedImg from '../assets/images/rejected.png';

// Types
import { OfferwallType } from '../types/earn/common';

const StyledTouchableRipple = styled(TouchableRipple)`
  height: 86px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  border-bottom-width: ${vars.borderWidth}px;
  padding-horizontal: ${3 * spacing.base}px;
  border-bottom-color: ${({ theme }) => theme.colors.neutralBorder};
  gap: ${spacing.base * 2}px;
`;

const LeftSide = styled.View`
  flex-direction: row;
  align-items: center;
  min-height: ${vars.transactionDetailHeight}px;
  flex: 1;
`;

const RightSide = styled.View`
  align-items: flex-end;
  flex-direction: column;
  gap: ${spacing.base}px;
  padding-top: ${spacing.base}px;
  padding-left: ${2 * spacing.base}px;
  padding-bottom: ${2.5 * spacing.base}px;
  min-height: ${vars.transactionDetailHeight}px;
`;

const DetailsWrapper = styled.View`
  flex-shrink: 1;
  flex-direction: column;
`;

const BoldText = styled(PrimaryLabel)`
  font-family: ${typo.main.semiBold};
`;

const DateText = styled(PrimaryLabel)`
  font-size: ${typo.size.nano}px;
  color: ${colors.darkGray3};
`;

const DescriptionText = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
`;

const StatusWrapper = styled.View<{ $hasDescription: boolean }>`
  flex-direction: row;
  gap: 6px;
  margin-top: 4px;
  position: relative;
  ${({ $hasDescription }) => !$hasDescription && 'top: -10px;'}
`;

const StatusImg = styled.Image`
  width: 16px;
  height: 16px;
`;

const StatusText = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const OfferwallLogo = styled.Image`
  width: 42px;
  height: 42px;
  position: relative;
  top: -10px;
`;

export type EarnActivityListItemProps = {
  title: string;
  description: string;
  status: OffersActivityStatusEnum;
  amount: string;
  completedAt: string;
  onPress: () => void;
  offerwall: OfferwallType;
  payableFrom: string;
};

export const EarnActivityListItem = memo((props: EarnActivityListItemProps) => {
  const { title, description, status, amount, completedAt, onPress, offerwall, payableFrom } = props;
  const theme = useTheme();
  const formatAmount = `${formatSats(amount)}`;
  const dateTime = formatFromNow(completedAt);

  const statusImg = useMemo(() => {
    switch (status) {
      case OffersActivityStatusEnum.PAID:
        return approvedImg;
      case OffersActivityStatusEnum.REJECTED:
        return rejectedImg;
      default:
        return pendingImg;
    }
  }, [status]);

  const statusLabel = useMemo(() => {
    if (Object.keys(OFFERS_ACTIVITY_STATUS_MAP).includes(status)) {
      return OFFERS_ACTIVITY_STATUS_MAP[status];
    }
    return OFFERS_ACTIVITY_STATUS_MAP[OffersActivityStatusEnum.PENDING];
  }, [status]);

  return (
    <StyledTouchableRipple
      testID={getEarnActivityListItemTestId({ title })}
      rippleColor={theme.colors.listItemRipple}
      onPress={onPress}
    >
      <OfferwallLogo source={getOfferwallLogo({ offerwall })} />
      <LeftSide>
        <DetailsWrapper>
          <BoldText numberOfLines={1}>{title}</BoldText>
          <DescriptionText numberOfLines={1}>{description}</DescriptionText>
          <StatusWrapper $hasDescription={!!description}>
            <StatusImg source={statusImg} />
            <StatusText>
              {statusLabel}
              {status === OffersActivityStatusEnum.PENDING &&
                ` - ${formatRemainingTime({
                  targetDate: payableFrom,
                  prefix: 'Confirms in ',
                  returnTimeOnly: todayIsAfter(new Date(payableFrom)) ? true : false,
                  timeEndedMessage: 'Will be paid soon',
                })}`}
              {status === OffersActivityStatusEnum.PENDING_VERIFICATION && ' - ID verification required'}
            </StatusText>
          </StatusWrapper>
        </DetailsWrapper>
      </LeftSide>
      <RightSide>
        <BoldText>
          +{formatAmount} {addPlural('sat', Number(amount))}
        </BoldText>
        <DateText>{dateTime}</DateText>
      </RightSide>
    </StyledTouchableRipple>
  );
});
