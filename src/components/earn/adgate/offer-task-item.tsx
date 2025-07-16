import React, { useState, useEffect } from 'react';
import styled, { useTheme } from 'styled-components/native';
import numeral from 'numeral';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { PopupText } from '../../PopupText';

// Constants
import { typo, spacing } from '../../../theme';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { LIGHT_THEME } from '../../../constants/themes';

// Assets
import status0 from '../../../assets/images/earn/status0.png';
import status0White from '../../../assets/images/earn/status0-white.png';
import status1 from '../../../assets/images/earn/status1.png';
import status2 from '../../../assets/images/earn/status2.png';
import status3 from '../../../assets/images/earn/status3.png';
import status4 from '../../../assets/images/earn/status4.png';

const Wrapper = styled.View`
  border-radius: ${spacing.base}px;
  background-color: ${({ theme }) => theme.colors.background7};
  padding: 10px 11px;
  justify-content: space-between;
  flex-flow: row;
  align-items: center;
`;

const Name = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const EarnDetails = styled.View`
  flex-flow: row;
  align-items: center;
  gap: 4px;
  height: 100%;
`;

const DynamicPayout = styled(EarnDetails)`
  flex-flow: column;
  gap: 0;
`;

const DynamicPayoutDetails = styled.View`
  flex-flow: row;
  gap: 4px;
  align-items: flex-end;
`;

const EarnInner = styled.View`
  align-items: flex-end;
  flex-flow: row;
  gap: 4px;
  height: 20px;
`;

const SatsAmount = styled(PrimaryLabel)<{ $crossed?: boolean }>`
  margin-top: 4px;
  font-size: ${typo.size.middle}px;
  font-family: ${({ $crossed }) => ($crossed ? typo.main.whyteRegular : typo.main.whyteBold)};
  line-height: ${typo.size.middle * 1.2}px;
  text-decoration-line: ${({ $crossed }) => ($crossed ? 'line-through' : 'none')};
`;

const DynamicPayoutAmount = styled(SatsAmount)`
  font-size: ${typo.size.tiny}px;
  justify-content: center;
  align-items: center;
  line-height: ${typo.size.tiny * 1.2}px;
`;

const Currency = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  line-height: ${typo.size.middle}px;
`;

const StatusIcon = styled.Image`
  width: 18px;
  height: 18px;
`;

const LeftSide = styled.View<{ $decrease?: boolean }>`
  flex-flow: row;
  max-width: ${({ $decrease }) => ($decrease ? 55 : 70)}%;
  gap: ${spacing.base}px;
  align-items: center;
`;

const EVENT_STATUS = {
  PENDING: 'pending',
  VIEWED: 'viewed',
  COMPLETED: 'completed',
  CANCELED: 'cancelled',
};

type OfferTaskItemProps = {
  flat_promotional_points: number;
  flat_points: number;
  dynamic_points: number;
  dynamic_promotional_points: number;
  dynamic_payout: number;
  name: string;
  status: string;
  pending_reason?: string;
};

export const OfferTaskItem = ({ event }: { event: OfferTaskItemProps }) => {
  const theme = useTheme();
  const [localEvent, setLocalEvent] = useState<OfferTaskItemProps>(event);
  const finalAmount = localEvent.flat_promotional_points ? localEvent.flat_promotional_points : localEvent.flat_points;
  let statusIcon;

  useEffect(() => {
    setLocalEvent(event);
  }, [event]);

  switch (event.status) {
    case EVENT_STATUS.PENDING:
      statusIcon = status3;
      break;
    case EVENT_STATUS.VIEWED:
      statusIcon = status1;
      break;
    case EVENT_STATUS.COMPLETED:
      statusIcon = status2;
      break;
    case EVENT_STATUS.CANCELED:
      statusIcon = status4;
      break;
    default:
      statusIcon = theme.type === LIGHT_THEME ? status0 : status0White;
  }

  return (
    <Wrapper>
      <LeftSide $decrease={!!localEvent.flat_promotional_points}>
        {localEvent.pending_reason ? (
          <PopupText
            icon={<StatusIcon source={statusIcon} resizeMode={RESIZE_CONTAIN} />}
            text={localEvent.pending_reason}
            theme={theme}
            placement="right"
          />
        ) : (
          <StatusIcon source={statusIcon} resizeMode={RESIZE_CONTAIN} />
        )}
        <Name>{localEvent.name || ''}</Name>
      </LeftSide>
      {finalAmount > 0 && !localEvent.dynamic_points && (
        <EarnDetails>
          <EarnInner>
            {!!localEvent.flat_points && (
              <SatsAmount $crossed={!!localEvent.flat_promotional_points}>
                {numeral(event.flat_points).format('0,0')}
              </SatsAmount>
            )}
            {!!localEvent.flat_promotional_points && (
              <SatsAmount>{numeral(localEvent.flat_promotional_points).format('0,0')}</SatsAmount>
            )}
            <Currency>sat{finalAmount > 1 && 's'}</Currency>
          </EarnInner>
        </EarnDetails>
      )}
      {!!localEvent.dynamic_points && (
        <DynamicPayout>
          <EarnInner>
            {!!localEvent.dynamic_points && (
              <SatsAmount $crossed={!!localEvent.dynamic_promotional_points}>
                {numeral(localEvent.dynamic_points).format('0,0')}
              </SatsAmount>
            )}
            {!!localEvent.dynamic_promotional_points && (
              <SatsAmount>{numeral(localEvent.dynamic_promotional_points).format('0,0')}</SatsAmount>
            )}
            <Currency>sat{localEvent.dynamic_points > 1 && 's'}</Currency>
          </EarnInner>
          {!!localEvent.dynamic_payout && (
            <DynamicPayoutDetails>
              <Currency>per</Currency>
              <DynamicPayoutAmount>${localEvent.dynamic_payout}</DynamicPayoutAmount>
            </DynamicPayoutDetails>
          )}
        </DynamicPayout>
      )}
    </Wrapper>
  );
};
