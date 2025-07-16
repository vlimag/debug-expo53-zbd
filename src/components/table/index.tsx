import React, { memo } from 'react';
import styled from 'styled-components/native';
import { useTheme } from 'styled-components';

// Components
import { Icon } from '../icon';
import { PrimaryLabel } from '../atoms/styled-atoms/styled';

// Constants
import { spacing, typo } from '../../theme';
import { ICONS, REMIX } from '../../constants/icons';

const SummaryRowContainer = styled.Pressable`
  background-color: ${({ $secBg, theme }) => ($secBg ? theme.colors.cashOutSummaryTotal : 'transparent')};
  padding: ${spacing.base * 1.5}px ${spacing.base * 2}px;
`;

const InnerRow = styled.View`
  flex-direction: row;
`;

const RowDesc = styled.Text`
  margin: 6px 0;
  font-size: ${typo.size.nano}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const SummaryItemContainer = styled.View`
  flex: ${({ $flex }) => $flex || 1};
  flex-direction: ${({ $isColumn }) => ($isColumn ? 'column' : 'row')};
  align-items: ${({ $isColumn, $descCenter }) => ($isColumn && !$descCenter ? 'flex-start' : 'center')};
`;

const SummaryLeftItem = styled.Text`
  color: ${({ theme }) => theme.colors.cashOutNeutral};
  font-family: ${typo.main.whyteBold};
`;

const SummaryRightItem = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  margin-left: ${spacing.base / 2}px;
`;

const RightDesc = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.mini}px;
`;

export const TableWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.cashOutSummaryBG};
  padding: ${spacing.base}px 0 0;
  border-radius: 8px;
  margin: ${spacing.base * 2}px 0 ${spacing.base * 3}px;
  width: 100%;
  overflow: hidden;
`;

const RightContainer = styled.View`
  flex-direction: row;
  width: 100%;
  justify-content: space-between;
`;

const RightInnerContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

type InnerRowProps = {
  title?: string;
  desc?: string;
  bottomDesc?: string;
  rowDesc?: string;
  renderQuestionMark?: Function;
  secBg?: boolean;
  onPress?: () => void;
  RightComp?: () => React.ReactNode;
  RightDescComp?: () => React.ReactNode;
  noBtcIcon?: Boolean;
  descCenter?: Boolean;
  flexRight?: number;
};

export const TableRow = memo(
  ({
    title,
    desc,
    bottomDesc,
    renderQuestionMark,
    secBg,
    RightComp,
    RightDescComp,
    noBtcIcon,
    descCenter,
    rowDesc,
    flexRight,
    onPress = () => {},
  }: InnerRowProps) => {
    const theme = useTheme();
    const handleRightSide = () => {
      if (desc)
        return (
          <>
            <RightInnerContainer>
              {!noBtcIcon && <Icon name={ICONS.RMX_BITCOIN} type={REMIX} color={theme.colors.neutralText} size={18} />}
              <SummaryRightItem>{desc}</SummaryRightItem>
            </RightInnerContainer>
            {RightDescComp ? <RightDescComp /> : null}
          </>
        );
      if (RightComp) return <RightComp />;
    };
    return (
      <SummaryRowContainer $secBg={secBg} onPress={onPress}>
        <InnerRow>
          {title && (
            <SummaryItemContainer>
              <SummaryLeftItem>{title}</SummaryLeftItem>
              {renderQuestionMark?.()}
            </SummaryItemContainer>
          )}
          <SummaryItemContainer $isColumn $descCenter={descCenter} $flex={flexRight}>
            <RightContainer>{handleRightSide()}</RightContainer>
            {bottomDesc && <RightDesc>{bottomDesc}</RightDesc>}
          </SummaryItemContainer>
        </InnerRow>
        {rowDesc && <RowDesc>{rowDesc}</RowDesc>}
      </SummaryRowContainer>
    );
  }
);
