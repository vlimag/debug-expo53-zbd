import React, { memo } from 'react';
import styled from 'styled-components/native';

// Components
import { BoldLabel } from '../../atoms/styled-atoms/styled';

// Constants
import { colors, spacing, typo, vars } from '../../../theme';
import { RESIZE_CONTAIN } from '../../../constants/image';

// Assets
import coin from '../../../assets/images/earn/survey-coin.png';

// Types
import { ArcadeQuestType, QuestType, SummariesData } from '../../../types/earn';

const Card = styled.View`
  background: ${colors.lime};
  width: 100%;
  padding: ${spacing.base}px ${spacing.base * 1.5}px ${spacing.base * 1.5}px;
  border-radius: ${vars.borderRadius * 2}px;
`;

const BottomCardContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const BottomCardLeft = styled.View`
  flex-direction: row;
  align-items: center;
`;

const BottomCardText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.small}px;
  color: ${colors.blackBlue};
  margin-top: 2px;
  margin-left: 4px;
`;
const CardTitle = styled(BottomCardText)`
  font-size: ${typo.size.regular}px;
`;

const BottomCardText2 = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.mini}px;
  margin-top: 4px;
`;

const CoinImg = styled.Image`
  width: ${spacing.base * 1.5}px;
  height: ${spacing.base * 1.5}px;
`;

const ExpiredCard = styled.View`
  background: ${colors.red4};
  width: 100%;
  padding: ${spacing.base}px ${spacing.base * 1.5}px ${spacing.base * 1.5}px;
  border-radius: ${vars.borderRadius * 2}px;
`;

const ExpiredCardText = styled(BoldLabel)`
  color: ${colors.blackBlue};
`;

const CardsWrapper = styled.View`
  margin-bottom: ${spacing.base}px;
  gap: ${spacing.base}px;
  width: 100%;
`;

export const QuestGameCard = memo(
  ({ quest, isExpired }: { quest: QuestType | ArcadeQuestType; isExpired?: boolean }) =>
    !!quest.offersData?.data?.summaries?.length && (
      <CardsWrapper>
        {(quest.offersData?.data?.summaries || [])?.map((offer: SummariesData, index: number) => (
          <Card key={`offer-cards-${index}`}>
            <CardTitle>{offer.appName}</CardTitle>
            <BottomCardContainer>
              <BottomCardLeft>
                <CoinImg source={coin} resizeMode={RESIZE_CONTAIN} />
                <BottomCardText>
                  <BoldLabel>{offer.amountSats * quest.bonusPercentage}</BoldLabel> sats
                </BottomCardText>
              </BottomCardLeft>
              <BottomCardText2>
                {quest.bonusPercentage * 100}% of {offer.amountSats} sats
              </BottomCardText2>
            </BottomCardContainer>
          </Card>
        ))}
        {isExpired &&
          Array.from({ length: quest?.offersData?.remaining_to_qualify }).map((_, index) => (
            <ExpiredCard key={`no-game-${index}`}>
              <ExpiredCardText>No game</ExpiredCardText>
            </ExpiredCard>
          ))}
      </CardsWrapper>
    )
);
