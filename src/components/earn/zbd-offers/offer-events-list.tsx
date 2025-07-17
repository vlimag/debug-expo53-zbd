import FastImage from '@d11/react-native-fast-image';
import React, { useMemo } from 'react';
import styled from 'styled-components/native';

// Components
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { PayoutInfo } from './payout-info';

// Utils
import { formatSats } from '../../../utils/amounts';

// Constants
import { LIGHT_THEME } from '../../../constants/themes';
import { colors, spacing } from '../../../theme';

// Assets
import bitcoinSideways from '../../../assets/images/bitcoin-sideways.png';

// types
import { GoKartOfferEventType, GoKartOfferRewardStatus } from '../../../types/earn/zbd-offers';

const EventsWrapper = styled.View`
  padding: 0 ${spacing.base * 3}px 0;
  margin: -${spacing.base * 2}px 0 ${spacing.base * 2}px 0;
  background-color: ${({ theme }) => theme.colors.background8};
`;

const StepsContainer = styled.View`
  margin-top: 12px;
  overflow: hidden;
`;

const StepsTitle = styled(BoldLabel)`
  font-size: 14px;
  margin-bottom: 12px;
`;

type StepRowProps = {
  isRejected?: boolean;
};
const StepRow = styled.View<StepRowProps>`
  flex-direction: row;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px;
  position: relative;
`;

type StepNumberCircleProps = {
  $isCompleted?: boolean;
};

const StepNumberCircle = styled.View<StepNumberCircleProps>`
  background-color: ${(props) => {
    if (props.$isCompleted) return colors.lime;
    return colors.magicBlue;
  }};
  width: 24px;
  height: 24px;
  border-radius: 12px;
  justify-content: center;
  align-items: center;
  margin-right: 8px;
`;

const StepNumberText = styled(BoldLabel)`
  color: ${colors.white};
  font-size: 12px;
  text-align: center;
`;

const BulletPointWrapper = styled.View`
  padding: 6px;
  margin-right: 8px;
  background-color: ${colors.magicBlue};
  border-radius: 60px;
  justify-content: center;
  align-items: center;
  width: 26px;
  height: 26px;
`;

const BulletPoint = styled(FastImage)`
  width: 16px;
  height: 16px;
  border-radius: 60px;
  margin-left: -2px;
`;

const StepContentWrapper = styled.View`
  flex: 1;
`;

const StepNameText = styled(PrimaryLabel)`
  font-size: 14px;
`;

const Line = styled.View`
  height: 100%;
  position: absolute;
  left: 20px;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.black : colors.white)};
  width: 1px;
`;

const BeforeFirstStep = styled.View`
  height: 1000%;
  position: absolute;
  left: 20px;
  background-color: ${({ theme }) => theme.colors.background8};
  width: 30px;
  bottom: 50%;
  left: 5px;
`;

const AfterLastStep = styled(BeforeFirstStep)`
  top: 50%;
`;

const EventsInnerWrapper = styled.View`
  position: relative;
  overflow: hidden;
`;

type RewardContainerProps = {
  isRejected?: boolean;
  isPaid?: boolean;
};
const RewardContainer = styled.View<RewardContainerProps>`
  background-color: ${({ theme, isPaid }) => (isPaid ? colors.lime : theme.colors.background)};
  padding: 4px 8px;
  border-radius: 4px;
  margin-left: 8px;
  opacity: ${(props) => (props.isRejected ? 0.5 : 1)};
`;

const RewardText = styled(PrimaryLabel)`
  font-size: 12px;
`;

type OfferEventsListProps = {
  events: GoKartOfferEventType[];
};

export const OfferEventsList: React.FC<OfferEventsListProps> = ({ events = [] }) => {
  const hasSequence = useMemo(
    () => events.some((evt) => typeof evt.sequenceNumber === 'number'),
    [events],
  );

  const sortedEvents = useMemo(() => {
    if (!hasSequence) return events;
    return [...events].sort((a, b) => {
      if (a.sequenceNumber === null && b.sequenceNumber === null) return 0;
      if (a.sequenceNumber === null) return 1;
      if (b.sequenceNumber === null) return -1;
      return a.sequenceNumber - b.sequenceNumber;
    });
  }, [events, hasSequence]);

  const renderTitle = () => {
    if (hasSequence) return 'Complete these steps to unlock the reward:';
    return 'Complete these tasks to unlock rewards:';
  };

  if (!events?.length) return null;

  return (
    <EventsWrapper>
      <StepsContainer>
        <StepsTitle>{renderTitle()}</StepsTitle>

        <EventsInnerWrapper>
          <Line />

          {sortedEvents.map((evt, index) => {
            const isRejected = evt.rewardStatus === GoKartOfferRewardStatus.Rejected;
            const isCompleted = evt.isUserCompleted;
            const isPaid = evt.rewardStatus === GoKartOfferRewardStatus.Success && !!evt.reward;

            return (
              <StepRow key={evt.offerEventId} isRejected={isRejected}>
                {index === 0 && <BeforeFirstStep />}
                {index === sortedEvents.length - 1 && <AfterLastStep />}
                {evt.sequenceNumber ? (
                  <StepNumberCircle $isCompleted={isCompleted}>
                    <StepNumberText>{evt.sequenceNumber}</StepNumberText>
                  </StepNumberCircle>
                ) : (
                  <BulletPointWrapper>
                    <BulletPoint source={bitcoinSideways} />
                  </BulletPointWrapper>
                )}

                <StepContentWrapper>
                  <StepNameText>{evt.name}</StepNameText>
                  <PayoutInfo
                    paymentStatus={evt.paymentStatus}
                    rewardStatus={evt.rewardStatus}
                    rewardPendingDays={evt.rewardPendingDays}
                    confirmedDate={evt.paidAt}
                    rejectionReason={evt.rejectionReason}
                    reward={evt.reward}
                  />
                </StepContentWrapper>

                {!!evt.reward && (
                  <RewardContainer isRejected={isRejected} isPaid={isPaid}>
                    <RewardText>
                      <BoldLabel>{formatSats(String(evt.reward))} </BoldLabel>sats
                    </RewardText>
                  </RewardContainer>
                )}
              </StepRow>
            );
          })}
        </EventsInnerWrapper>
      </StepsContainer>
    </EventsWrapper>
  );
};
