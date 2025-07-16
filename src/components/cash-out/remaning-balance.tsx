import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Components
import { Icon } from '../icon';
import { PopupText } from '../PopupText';

// Utils
import { selectTheme } from '../../selectors/theme';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { spacing, typo } from '../../theme';

const RemainingSatsContainer = styled.View`
  width: 100%;
  align-items: center;
  justify-content: center;
`;

const RemainingSatsRightContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const RemainingSatsLabel = styled.Text`
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
  margin-left: ${spacing.base / 3}px;
  color: ${({ theme }) => theme.colors.neutralText};
`;

const SatsLabel = styled.Text`
  font-size: ${typo.size.small}px;
  color: ${({ theme }) => theme.colors.neutralText};
  font-family: ${typo.main.whyteRegular};
`;

const RemainingSatsDesc = styled.Text`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.neutralText};
`;

const LabelWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const QuestionMarkContainer = styled.View`
  position: absolute;
  right: ${spacing.base * 2}px;
  top: 3px;
`;

const remainingBalanceDesc = ({ isHorizontal }) => (
  <RemainingSatsDesc>{`${isHorizontal ? ' ' : ''}available balance`}</RemainingSatsDesc>
);

type Props = {
  value: number;
  isHorizontal?: boolean;
};

export const RemainingWrapper = ({ value, isHorizontal }: Props) => {
  const theme = useSelector(selectTheme);

  const Popup = () => (
    <PopupText
      theme={theme}
      text={`Shows 2% less than your total\nbalance to make sure you can\ncover fees.`}
      iconStyles={{
        marginLeft: 4,
      }}
    />
  );

  const RemainingBalanceContainer = () => (
    <LabelWrapper>
      {remainingBalanceDesc({
        isHorizontal,
      })}
      {!isHorizontal && <Popup />}
    </LabelWrapper>
  );

  return (
    <RemainingSatsContainer>
      <RemainingSatsRightContainer>
        <Icon name={ICONS.RMX_BITCOIN} type={REMIX} color={theme.colors.neutralText} size={18} />
        <RemainingSatsLabel>{value}</RemainingSatsLabel>
        <SatsLabel>{' sats'}</SatsLabel>
        {isHorizontal && <RemainingBalanceContainer />}
      </RemainingSatsRightContainer>
      {!isHorizontal && <RemainingBalanceContainer />}
      {isHorizontal && (
        <QuestionMarkContainer>
          <Popup />
        </QuestionMarkContainer>
      )}
    </RemainingSatsContainer>
  );
};
