/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import moment from 'moment';
import { Moment } from 'moment-timezone';
import React, { useCallback } from 'react';
import styled, { useTheme } from 'styled-components/native';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useAdgate } from '../../hooks/useAdgate';

// Components
import { Icon } from '../../components/icon';
import { Button } from '../../components/atoms/button';
import { NavBarContainer } from '../../containers/nav-bar';
import { TimeLeftCard } from '../../components/time-left-card';
import { TopPadding } from '../../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { PrimaryLabel, BoldLabel } from '../../components/atoms/styled-atoms/styled';
import { QuestGameCard } from '../../components/earn/quests/quest-game';

// Utils
import { addPlural } from '../../utils/string';
import { numberToWords } from '../../utils/number';
import { calculateEarningsAndBonus } from '../../utils/earn';
import { useQuestTracking } from '../../hooks/useQuestTracking';
import { daysUntil, formatDateTimeUserFriendly, formatRemainingTime } from '../../utils/datetime';

// Constants
import { ICONS } from '../../constants/icons';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { colors, spacing, typo, vars } from '../../theme';
import { ONBOARDING_QUEST_DETAILS_WRAPPER_ID } from '../../constants/tests';
import { isIOS } from '../../constants/is-platform';
import { ADGATE_OFFERS_ROUTE } from '../../constants/routes';

// Actions
import { goBack, navigate } from '../../router/navigation-service';

// Services
import { launchAdjoePlaytime } from '../../services/adjoe';

// Assets
import coins from '../../assets/images/earn/coins2.png';

// Types
import { ArcadeQuestConfigType, QuestType } from '../../types/earn';

const Wrapper = styled.ScrollView`
  background-color: ${({ theme }) => theme.colors.background};
  flex: 1;
  overflow: visible;
  padding: 0 ${spacing.base * 3}px;
  margin-top: ${spacing.base * 3}px;
`;

const ButtonWrapper = styled.View`
  padding: 30px;
  background-color: ${({ theme }) => theme.colors.background};
`;

const InfoContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.background7};
  border-radius: ${vars.borderRadius * 2}px;
  padding: ${spacing.base * 3}px;
  align-items: center;
`;

// Fixing overlay hidden in android for time warning (UI bug)
const OutterInfoContainer = styled.View`
  padding-top: ${spacing.base * 2}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large}px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.regular}px;
  margin: ${spacing.base}px 0;
  text-align: center;
`;

const SubDesc = styled(Description)`
  font-size: ${typo.size.tiny}px;
  margin-top: 0;
  margin-bottom: ${spacing.base * 3}px;
`;

const SubDesc2 = styled(SubDesc)`
  font-size: ${typo.size.medium}px;
  margin-bottom: ${spacing.base * 2}px;
  margin-top: -${spacing.base * 2}px;
`;

const EarnContainer = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${spacing.base * 4}px;
`;

const InnerEarnContainer = styled.View``;

const Amount = styled(PrimaryLabel)`
  font-size: ${typo.size.large2}px;
`;

const SatslLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.medium}px;
`;

const Image = styled.Image`
  width: 54px;
  height: 61px;
  margin-right: ${spacing.base}px;
`;

const DetailsSection = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.regular}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
`;

const DetailsInfo = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.small}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: ${spacing.base}px ${spacing.base * 2}px ${spacing.base * 4}px;
  text-align: center;
`;

const PlaytimeCta2 = styled.TouchableOpacity<{ $isFirstItem: boolean }>`
  flex-direction: row;
  align-items: center;
  margin-top: ${({ $isFirstItem }) => spacing.base * ($isFirstItem ? 1 : 2)}px;
  background-color: ${colors.red4};
  width: 100%;
  border-radius: ${vars.borderRadius * 4}px;
  padding: ${spacing.base}px ${spacing.base * 2}px;
  justify-content: space-between;
`;

const PlatimeCta2Label = styled.Text`
  color: ${colors.blackBlue};
  font-size: ${typo.size.small}px;
  font-family: ${typo.main.whyteRegular};
`;

const CTAIconWrapper = styled.View`
  background-color: ${colors.white};
  height: 20px;
  width: 20px;
  justify-content: center;
  align-items: center;
  border-radius: ${vars.borderRadius * 8}px;
  border: 1px solid ${colors.blackBlue};
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: -7px;
  height: 24px;
  right: 24px;
`;

type Props = {
  theme: any;
  navigation: Record<string, any>;
  fetchSettings: (...args: Array<any>) => any;
  updateCurrency: (...args: Array<any>) => any;
  settings: Record<string, any>;
  route: { params: { quest: QuestType; isArcadeQuest?: boolean; arcadeConfig: ArcadeQuestConfigType } };
};

const topDescription = ({
  isArcadeQuest,
  quest,
  arcadeConfig,
}: {
  isArcadeQuest: boolean;
  quest: QuestType;
  arcadeConfig: ArcadeQuestConfigType;
}) =>
  isArcadeQuest ? (
    <Description>
      Play {numberToWords(quest.offersData.required_to_qualify)} new{' '}
      {addPlural('game', quest.offersData.required_to_qualify)} on the Arcade, then earn a{' '}
      <BoldLabel>{quest.bonusPercentage * 100}% bonus</BoldLabel> on Day {arcadeConfig?.timePeriodInDays}!
    </Description>
  ) : (
    <Description>
      Maximize your rewards on {numberToWords(quest.offersData.required_to_qualify)}{' '}
      {addPlural('game', quest.offersData.required_to_qualify)}, then earn a{' '}
      <BoldLabel>{quest.bonusPercentage * 100}% bonus</BoldLabel> on Day {quest?.timePeriodInDays}!
    </Description>
  );

const claimInArcade = (quest: QuestType) =>
  `${formatRemainingTime({ targetDate: quest.end_datetime, suffix: ':', prefix: 'Claim in ' })}`;

export const OnboardingQuestDetailsScreen = ({ route }: Props) => {
  const theme = useTheme();
  const { startQuest } = useQuestTracking();
  const { launchAdgate } = useAdgate();
  const { params } = route;
  const { quest, isArcadeQuest, arcadeConfig } = params || {};

  useAndroidBackButton();

  const handleLaunch = () => {
    if (isArcadeQuest) return isIOS ? launchAdgate() : navigate(ADGATE_OFFERS_ROUTE);
    startQuest();
    launchAdjoePlaytime({ location: 'Onboarding Quest Details' });
  };

  const handleDaysUntil = useCallback(() => {
    return (
      daysUntil(quest.end_datetime) <= 8 && (
        <TimeLeftCardWrapper
          iconColor={colors.blackBlue}
          textColor={colors.blackBlue}
          endDate={quest.end_datetime}
          animateOut={false}
        />
      )
    );
  }, [quest]);

  return (
    <ScreenWrapperContainer testID={ONBOARDING_QUEST_DETAILS_WRAPPER_ID} bgColor={theme.colors.background}>
      <NavBarContainer
        leftIconOnPress={goBack}
        title={'Back'}
        leftIconName={ICONS.ARROW_LEFT}
        customIOSBackAction={goBack}
      />
      <TopPadding />
      <Wrapper theme={theme}>
        <>
          <OutterInfoContainer>
            <InfoContainer>
              {handleDaysUntil()}
              <Title>{isArcadeQuest ? 'Arcade Quest!' : 'Playtime Quest'}</Title>
              {topDescription({ isArcadeQuest, quest, arcadeConfig })}
              <SubDesc>Ends {formatDateTimeUserFriendly(moment.utc(quest.end_datetime) as Moment)}</SubDesc>
              {(!!quest.bonus_amount || !!quest.offersData?.bonus_amount) && (
                <EarnContainer>
                  <Image source={coins} resizeMode={RESIZE_CONTAIN} />
                  <InnerEarnContainer>
                    <PrimaryLabel>
                      {!quest.bonus_amount && quest.offersData.remaining_to_qualify !== 0
                        ? `You could earn:`
                        : isArcadeQuest
                        ? claimInArcade(quest)
                        : 'Your Bonus:'}
                    </PrimaryLabel>
                    <Amount>
                      {quest.bonus_amount || quest.offersData?.bonus_amount || 0}
                      <SatslLabel>sats</SatslLabel>
                    </Amount>
                  </InnerEarnContainer>
                </EarnContainer>
              )}
              {quest.bonus_amount && (
                <SubDesc2>Play {quest.offersData.required_to_qualify} games to get your bonus!</SubDesc2>
              )}
              <QuestGameCard quest={quest} />
              {Array.from({ length: quest.offersData.remaining_to_qualify }).map((_, index) => (
                <PlaytimeCta2 key={index} onPress={handleLaunch} $isFirstItem={index === 0}>
                  <PlatimeCta2Label>Find another game</PlatimeCta2Label>
                  <CTAIconWrapper>
                    <Icon name={ICONS.ARROW_RIGHT} size={12} color={colors.black} />
                  </CTAIconWrapper>
                </PlaytimeCta2>
              ))}
            </InfoContainer>
          </OutterInfoContainer>
          <ButtonWrapper>
            <Button
              type={PRIMARY_BUTTON}
              label={isArcadeQuest ? 'Find a Game' : 'Launch Playtime'}
              onPress={handleLaunch}
            />
          </ButtonWrapper>
          <DetailsSection>Quest Details</DetailsSection>
          <DetailsInfo>
            {`You must download and play at least ${quest.offersData.required_to_qualify}${
              isArcadeQuest ? ' new' : ''
            } ${addPlural(
              'game',
              quest.offersData.required_to_qualify
            )} to receive your bonus. Bonus can be claimed after ${
              quest?.timePeriodInDays || arcadeConfig?.timePeriodInDays
            } days once you’ve completed the Quest requirements.\n\n`}
            {isArcadeQuest
              ? `Bonus’ are calculated using your top ${numberToWords(
                  quest.offersData.required_to_qualify
                )} Arcade games started and played during the quest. How your bonus is calculated:\n`
              : `Bonus’ are calculated from your top ${numberToWords(
                  quest.offersData.required_to_qualify
                )} Playtime games. How your bonus is calculated:\n`}
            {calculateEarningsAndBonus(3, quest.bonusPercentage)}
          </DetailsInfo>
        </>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
