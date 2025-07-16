import React, { memo, useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../../../icon';
import { QuestModal } from '../quest-modal';
import { AnimatedTouchable } from '../../../animated-touchable';
import { TimeLeftCard } from '../../../time-left-card';
import { BoldLabel } from '../../../atoms/styled-atoms/styled';

// Utils
import { navigate } from '../../../../router/navigation-service';
import { daysUntil } from '../../../../utils/datetime';
import { getHideOnboardinQuest, setHideOnboardinQuest } from '../../../../utils/earn';

// Hooks
import { useOnboardingQuest } from '../../../../hooks/query/useOnboardingQuest';

// Constants
import { colors, spacing, typo, vars } from '../../../../theme';
import { ONBOARDING_QUEST_DETAIS_ROUTE } from '../../../../constants/routes';
import { ALLOWED_QUEST_TYPES, onboardingQuestTypes, onboardingResultsStatuses } from '../../../../constants/quests';
import { RESIZE_CONTAIN } from '../../../../constants/image';
import { ICONS } from '../../../../constants/icons';

// Assets
import onboardingQuestBg from '../../../../assets/images/earn/onboarding-quest-bg.png';
import onboardingPrefixStart from '../../../../assets/images/earn/prefix-start.png';
import onboardingCoins from '../../../../assets/images/earn/coins.png';
import onboardingArrowRight from '../../../../assets/images/earn/arrow-right.png';
import coin from '../../../../assets/images/earn/survey-coin.png';

// Types
import { QuestType } from '../../../../types/earn';

// Selectors
import { selectAccountUserId } from '../../../../selectors/account';

const CTAWrapper = styled(AnimatedTouchable)`
  align-items: center;
  flex-direction: row;
  border-radius: ${vars.borderRadius * 3}px;
  border: 1px solid black;
  margin-top: ${spacing.base}px;
  margin-left: -${spacing.base / 2}px;
  padding: 4px 4px 4px 12px;
  align-self: flex-start;
  background-color: white;
`;

const CTALabel = styled.Text``;

const OutterAnimated = styled(Animated.View)`
  padding-top: ${spacing.base * 3}px;
  margin: -${spacing.base * 2}px 0 ${spacing.base * 2.6}px;
`;

const BGWrapper = styled.ImageBackground`
  flex-direction: row;
  overflow: hidden;
  justify-content: center;
  align-items: center;
  padding: ${spacing.base}px ${spacing.base * 3}px;
`;

const InnerWrapper = styled.ImageBackground`
  flex: 1;
  justify-content: center;
`;

const Title = styled.Text<{ $fontSize: number }>`
  color: ${colors.blackBlue};
  line-height: 28px;
  font-family: ${typo.main.whyteRegular};
  font-size: ${({ $fontSize }) => $fontSize || typo.size.large}px;
`;

const BottomDesc = styled.Text<{ $fontSize: number }>`
  color: ${colors.blackBlue};
  font-size: ${({ $fontSize }) => $fontSize || typo.size.tiny}px;
  font-family: ${typo.main.whyteRegular};
  margin-right: 4px;
`;

const YourBonus = styled(BottomDesc)`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
`;

const SatsAmount = styled.Text`
  color: ${colors.blackBlue};
  margin-left: ${spacing.base / 2}px;
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.large2}px;
`;

const SatsLabel = styled.Text`
  font-size: ${typo.size.tiny}px;
  font-family: ${typo.main.whyteRegular};
  margin-right: 4px;
`;

const BottomDescContainer = styled.View`
  justify-content: center;
`;

const TitleWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const TitleImg = styled.Image`
  height: 26px;
  width: 26px;
  margin-right: 5px;
  margin-top: -5px;
`;

const CoinsImg = styled.Image`
  height: 100px;
  width: 70px;
  margin-right: 16px;
  border-radius: ${vars.borderRadius * 2}px;
`;

const CTAImg = styled.Image`
  height: 20px;
  width: 20px;
  margin-left: 8px;
`;

const BonusContainer = styled.View`
  flex-direction: row;
  align-items: center;
  margin: -${spacing.base}px 0;
`;

const CoinImg = styled.Image`
  width: 26px;
  height: 26px;
`;

export const OnboardingQuestTopClose = styled.TouchableOpacity`
  position: absolute;
  top: ${spacing.base * 3.5}px;
  z-index: 200;
  right: ${spacing.base * 1.5}px;
  border-radius: 100px;
  flex-direction: row;
  align-items: center;
  padding: ${spacing.base / 2}px;
  background-color: rgba(255, 255, 255, 0.6);
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: 16px;
  height: 17px;
  right: 25px;
`;

export const OnboardingQuestCard = memo(
  ({
    isWalletScreen = false,
    setQuestHidden = () => {},
    questHidden = false,
  }: {
    isWalletScreen?: boolean;
    setQuestHidden?: (flag: boolean, expired?: boolean) => void;
    questHidden?: boolean;
  }) => {
    const {
      data,
      handleClaim,
      handleAckExpired,
      setState: invalidateQuery,
      isError,
    } = useOnboardingQuest({ options: { enabled: true } });

    const userId = useSelector(selectAccountUserId);
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [claimedAmount, setClaimedAmount] = useState<number>(0);
    const [isClaiming, setIsClaming] = useState<boolean>(false);
    const [hideExpired, setHideExpired] = useState<boolean>(false); // optimistic rendering

    const handleIsOnboardingQuestHidden = async () => {
      const hidden = await getHideOnboardinQuest(userId);
      setQuestHidden(!!hidden);
    };

    useEffect(() => {
      handleIsOnboardingQuestHidden();
    }, []);

    useEffect(() => {
      if (!data?.quests?.length) setQuestHidden(true);
    }, [data]);

    const handleTitleCopy = useCallback(
      (quest: QuestType) => {
        if (quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED) return 'Claim your bonus!';
        if (quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED) return 'Quest Expired';
        if (quest.status === onboardingResultsStatuses.ACTIVE_QUALIFIED)
          return `Keep playing for your ${quest.bonusPercentage * 100}% bonus!`;
        return 'Welcome to ZBD!';
      },
      [data]
    );

    const handleClaimHelper = useCallback(
      async (quest: QuestType) => {
        if (isClaiming) return;
        setIsClaming(true);
        await handleClaim(quest.id, setIsModalVisible, setClaimedAmount);
        setIsClaming(false);
      },
      [handleClaim, isClaiming]
    );

    const showCard = useCallback(
      (quest: QuestType) => {
        if (!quest) return false;
        if (quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED && daysUntil(quest.claim_datetime) >= 0)
          return true;
        if (
          (quest.status === onboardingResultsStatuses.ACTIVE_QUALIFIED ||
            quest.status === onboardingResultsStatuses.ACTIVE) &&
          daysUntil(quest.end_datetime) >= 0
        )
          return true;
        if (quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED) {
          setQuestHidden(true, true);
          return true;
        }
        return false;
      },
      [setQuestHidden]
    );

    const handleDesc = useCallback(
      (quest: QuestType) => (
        <BottomDescContainer>
          {quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED && (
            <BottomDesc $fontSize={20}>Find more games and great ways to earn below.</BottomDesc>
          )}
          {quest.status === onboardingResultsStatuses.ACTIVE ? (
            <BottomDesc $fontSize={20}>
              Play{' '}
              {quest.offersData?.required_to_qualify === quest.offersData?.remaining_to_qualify
                ? `${quest.offersData.required_to_qualify} Playtime games and get a `
                : `${quest.offersData.remaining_to_qualify} more game${
                    quest.offersData.remaining_to_qualify > 1 ? 's' : ''
                  } for your `}
              <BoldLabel>{`${quest.bonusPercentage * 100}% bonus!`}</BoldLabel>
            </BottomDesc>
          ) : quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED ||
            quest.status === onboardingResultsStatuses.ACTIVE_QUALIFIED ? (
            <>
              {quest.status !== onboardingResultsStatuses.COMPLETED_UNCLAIMED && <YourBonus>Your Bonus:</YourBonus>}
              <BonusContainer>
                <CoinImg source={coin} resizeMode={RESIZE_CONTAIN} />
                <SatsAmount>
                  {quest.bonus_amount || 0}
                  <SatsLabel> sats</SatsLabel>
                </SatsAmount>
              </BonusContainer>
            </>
          ) : null}
        </BottomDescContainer>
      ),
      [data]
    );

    const handleCTA = useCallback(
      (quest: QuestType) => {
        if (quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED) return null;
        const action = () =>
          quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED
            ? handleClaimHelper(quest)
            : navigate(ONBOARDING_QUEST_DETAIS_ROUTE, { quest });
        return (
          <CTAWrapper onPress={action}>
            {isClaiming ? (
              <ActivityIndicator size={9} color={colors.blackBlue} />
            ) : (
              <CTALabel>
                {quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED
                  ? 'Claim now'
                  : quest?.bonus_amount
                  ? 'See your Progress'
                  : 'More Details'}
              </CTALabel>
            )}
            <CTAImg source={onboardingArrowRight} />
          </CTAWrapper>
        );
      },
      [data, isClaiming]
    );

    const handleAckPress = useCallback((id: string) => {
      handleAckExpired(id);
      setHideExpired(true);
    }, []);

    const handleSourceImg = useCallback((quest: QuestType) => {
      if (quest.type === onboardingQuestTypes.SDK_REWARDS) {
        return quest.questConfig?.app_icon ? { uri: quest.questConfig.app_icon } : onboardingCoins;
      }
      return onboardingCoins;
    }, []);

    const handleHide = useCallback(() => {
      setQuestHidden(true);
      setHideOnboardinQuest(userId);
    }, [setQuestHidden, setHideOnboardinQuest, userId]);

    return questHidden || isError || !data?.quests?.length
      ? null
      : data?.quests?.map((quest: QuestType, index: number) => {
          if (showCard(quest)) {
            return (
              ALLOWED_QUEST_TYPES.includes(quest.type) && (
                <OutterAnimated
                  $isWalletScreen={isWalletScreen}
                  key={`outter-card-${index}`}
                  entering={FadeInDown}
                  style={{ marginTop: isWalletScreen ? 8 : 0 }}
                >
                  {!isWalletScreen &&
                    daysUntil(quest.end_datetime) <= 8 &&
                    daysUntil(quest.end_datetime) >= 0 &&
                    quest.status !== onboardingResultsStatuses.EXPIRED_DISQUALIFIED && (
                      <TimeLeftCardWrapper endDate={quest.end_datetime} small animateOut={false} />
                    )}
                  {!hideExpired && quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED && (
                    <OnboardingQuestTopClose
                      onPress={() =>
                        !hideExpired && quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED
                          ? handleAckPress(quest.id)
                          : handleHide()
                      }
                    >
                      <Icon name={ICONS.CLOSE} size={18} color={colors.blackBlue} />
                    </OnboardingQuestTopClose>
                  )}
                  <BGWrapper source={onboardingQuestBg}>
                    <CoinsImg source={handleSourceImg(quest)} resizeMode={RESIZE_CONTAIN} />
                    <InnerWrapper>
                      <TitleWrapper>
                        <TitleImg source={onboardingPrefixStart} />
                        <Title
                          $fontSize={
                            quest.status === onboardingResultsStatuses.COMPLETED_UNCLAIMED
                              ? typo.size.medium3
                              : quest.status === onboardingResultsStatuses.EXPIRED_DISQUALIFIED
                              ? typo.size.large
                              : typo.size.tiny
                          }
                        >
                          {handleTitleCopy(quest)}
                        </Title>
                      </TitleWrapper>
                      {handleDesc(quest)}
                      {handleCTA(quest)}
                    </InnerWrapper>
                  </BGWrapper>
                  <QuestModal
                    isVisible={isModalVisible}
                    amount={claimedAmount} // helper prop to get converted usd to sats
                    quest={quest}
                    onClose={() => {
                      invalidateQuery(true);
                      setQuestHidden(true);
                      setIsModalVisible(false);
                    }}
                  />
                </OutterAnimated>
              )
            );
          }
          return null;
        });
  }
);
