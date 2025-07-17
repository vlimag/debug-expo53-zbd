/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// @flow
import React, { useState, useEffect, useRef } from 'react';
import { VideoView } from 'expo-video';
import { useSelector } from 'react-redux';
import { ActivityIndicator, View } from 'react-native';
import styled from 'styled-components/native';
import Animated, { FadeIn, FadeOut, ZoomInEasyDown } from 'react-native-reanimated';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { Button } from '../components/atoms/buttons/button';
import { Icon } from '../components/icon';
import { MagicButton } from '../components/atoms/buttons/magic-button';
import { ApplovinButtonRewards } from '../components/atoms/buttons/applovin-button-rewards';
import { AppLovinMrecBanner } from '../components/earn/applovin/applovin-mrec-banner';
import { useInterstitialAds } from '../contexts/interstitial-ads-provider';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { AnimatedTouchable } from '../components/animated-touchable';

// Constants
import { ICONS, REMIX } from '../constants/icons';
import { typo, colors, spacing, vars } from '../theme';
import { POLLS_WATCH_VIDEO_BUTTON } from '../constants/tests';
import { isAndroid } from '../constants/is-platform';

// Actions
import { claimPollResult, fetchPollResults, submitPollResult } from '../actions/polls';
import { fetchApplovinZapAllowance } from '../actions/applovin';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectPolls } from '../selectors/polls';
import { selectApplovinRewardsButtonEnabled, selectApplovinPayoutAmount } from '../selectors/applovin';

// Utils
import { formatTomorrow } from '../utils/datetime';
import { goBack } from '../router/navigation-service';
import { getVisitorData } from '../utils/get-visitor-data';
import { numberWithCommas } from '../utils/number';
import { getAdId } from '../utils/analytics';

// Hooks
import { useScreen } from '../hooks/useScreen';
import { toastError } from '../utils/toast';
import { truncate } from '../utils/string';
import { isNumber } from '../utils/type';

// Assets
import cloudVideo from '../assets/videos/cloud-animation-bg.mp4';
import pollsBg from '../assets/images/polls.png';
import cupImg from '../assets/images/earn/cup.png';
import day1Img from '../assets/images/earn/day1.png';
import day2Img from '../assets/images/earn/day2.png';

// Hooks
import { usePollStreak } from '../hooks/earn-screen/usePollStreak';
import { useAppsFlyerId } from '../hooks/use-appsflyer-id';
import { useAppDispatch } from '../hooks/redux';

// Contexts
import { usePromptContext } from '../contexts/prompts';

// Types
import { PromptType } from '../types/prompts';

const PAGE_TITLE = 'Daily Poll';

const validAnswers = new Set(['0', '1', '2', '3']);

const Wrapper = styled.ScrollView`
  flex: 1;
  padding: 20px;
`;

const PollContainer = styled.View`
  background-color: white;
  padding: 20px;
  border-radius: 20px;
  margin-bottom: 20px;
`;

const QuestionText = styled.Text`
  font-size: ${typo.size.large}px;
  text-align: center;
  font-family: ${typo.main.whyteBold};
  margin-bottom: 15px;
  line-height: 34px;
`;

const PollAnswer = styled.TouchableOpacity`
  background-color: ${colors.lightGray9};
  border-radius: 30px;
  margin-bottom: 15px;
  padding: 15px;
  flex-direction: row;
  position: relative;
  justify-content: space-between;
  height: 55px;
  overflow: hidden;
  align-items: center;
`;

const PollText = styled.Text`
  font-size: ${typo.size.regular}px;
  font-family: ${typo.main.whyteBold};
  padding: 0px 10px;
`;

const Check = styled.View<{ $checked: boolean }>`
  border: 1px solid white;
  border-color: ${({ $checked }) => ($checked ? colors.magicBlue : 'white')};
  height: 17px;
  width: 17px;
  border-radius: 12px;
  background-color: ${({ $checked }) => ($checked ? colors.magicBlue : 'white')};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ButtonContainer = styled.View`
  padding-bottom: 20px;
`;

const HomeButtonContainer = styled.View`
  margin: 0px 20px 50px;
`;

const BaseText = styled.Text`
  text-align: center;
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteRegular};
`;

const BoldText = styled(BaseText)`
  font-family: ${typo.main.whyteBold};
`;

const AnswerText = styled(BaseText)`
  font-family: ${typo.main.whyteBold};
  margin-bottom: 21px;
`;

const Polls = styled.View`
  padding: 15px 0px;
`;

const Percent = styled.Text`
  text-align: center;
  right: 0;
  font-size: ${typo.size.regular}px;
  font-family: ${typo.main.whyteBold};
  padding-right: 5px;
`;

const PercentageBar = styled.View<{ height: number; width: number }>`
  position: absolute;
  height: ${({ height }) => height}px;
  width: ${({ width }) => width}px;
  background-color: ${colors.lightGray10};
`;

const RowCenteredContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const ClaimContainer = styled(Animated.View)`
  justify-content: center;
  align-items: center;
  width: 100%;
`;

const ClaimContainerContent = styled(Animated.View)`
  justify-content: center;
  align-items: center;
  width: 100%;
`;

const CupImage = styled.Image`
  height: 91px;
  width: 82px;
`;

const ClaimTitle = styled.Text`
  font-family: ${typo.main.regular};
  font-size: 28px;
  color: ${colors.white};
  margin-top: ${spacing.base * 3}px;
`;

const ClaimDesc = styled(BaseText)`
  font-size: ${typo.size.middle}px;
  color: ${colors.white};
  margin-top: ${spacing.base}px;
  max-width: 280px;
`;

const ClaimDesc2 = styled(ClaimDesc)`
  font-size: ${typo.size.medium}px;
  margin-top: ${spacing.base * 4}px;
`;

const Streak = styled(ClaimDesc)`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.medium2}px;
  margin-top: ${spacing.base}px;
  color: ${colors.lime};
`;

const DayImage = styled.Image`
  height: 32px;
  width: 272px;
  margin-top: ${spacing.base * 3}px;
`;

const ClaimButtonsWrapper = styled.View<{ $moreSpace: boolean }>`
  flex-direction: row;
  gap: 12px;
  align-items: flex-end;
  margin-top: ${({ $moreSpace }) => spacing.base * ($moreSpace ? 2 : 1)}px;
`;

const ClaimButton = styled.View<{ $appLovinEnabled: boolean }>`
  width: 139px;
  height: 50px;
  background: ${colors.lime};
  color: black;
  border-radius: 50px;
  justify-content: center;
  margin-top: ${({ $appLovinEnabled }) => (!$appLovinEnabled ? spacing.base * 2 : 0)}px;
`;

const ClaimButtonText = styled(BaseText)`
  color: black;
  font-family: ${typo.main.whyteBold};
`;

const ReturnHome = styled(ClaimDesc)`
  font-size: ${typo.size.medium}px;
  margin-top: ${spacing.base * 4}px;
  font-family: ${typo.main.bold};
  color: ${colors.magicBlue};
`;

const ButtonsContainer = styled.View`
  align-items: center;
  margin-top: ${isAndroid ? spacing.base * 2 : 0}px;
  gap: 12px;
  flex-flow: row;
  justify-content: center;
`;

const AnimationWrapper = styled(Animated.View)<{ $screenWidth: number; $screenHeight: number }>`
  top: 0;
  left: 0;
  z-index: -1;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  height: ${({ $screenHeight }) => $screenHeight}px;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.9);
`;

const StyledVideo = styled(VideoView)`
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
`;

const WatchVideoBtnWrapper = styled.View`
  margin-top: 20px;
`;

const SatsAmountLabel = styled(BoldText)`
  font-size: ${typo.size.small}px;
`;

const SatsLabel = styled(BaseText)`
  font-size: ${typo.size.small}px;
`;

const HatWrapper = styled.View`
  align-items: center;
  position: absolute;
  top: -17px;
  left: 0;
  right: 0;
  z-index: 5;
`;

const WatchVideoHat = styled.View`
  background-color: ${colors.yellow3};
  border-radius: ${vars.borderRadius}px;
  flex-flow: row;
  padding: 2px 10px;
  width: 65px;
  text-align: center;
  justify-content: center;
  align-items: center;
  border: 1px solid ${colors.dark};
`;

export const PollScreen = () => {
  const { screenWidth, screenHeight } = useScreen();
  const theme = useSelector(selectTheme);
  const dispatch = useAppDispatch();
  const applovinRewardButtonEnabled = useSelector(selectApplovinRewardsButtonEnabled);
  const applovinPayoutAmount = useSelector(selectApplovinPayoutAmount);
  const { appsflyerId } = useAppsFlyerId();
  const initialStreakCount = useRef(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [submittedAnswer, setSubmittedAnswer] = useState(false);
  const [answerHeights, setAnswerHeights] = useState({});
  const [answerWidths, setAnswerWidths] = useState({});
  const [percentages, setPercentages] = useState([]);
  const [claimView, setClaimView] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showHomeButton, setShowHomeButton] = useState(false);
  const [oldAnswer, setOldAnswer] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newSubmission, setNewSubmission] = useState(false);
  const { setPromptWithDelay } = usePromptContext();
  const { showInterstitial } = useInterstitialAds();

  const polls = useSelector(selectPolls);

  const {
    streakCount,
    isLoading: isLoadingPollStreak,
    error: errorStreakCount,
    refetch: refetchPollStreak,
  } = usePollStreak();

  const internalStreakCount = initialStreakCount.current + 1;
  const isAtLastStepOfStreak = internalStreakCount >= 3;

  const pollStatus = polls.statuses[polls.todaysPoll?.id];
  const canClaim = pollStatus?.canClaim;
  const pollAmount = pollStatus?.amount;
  const fetchingStatusOfCurrentPoll = !pollAmount;
  const pollResultsCount = polls.results?.results_count ?? 0;

  useEffect(() => {
    if (!isNumber(initialStreakCount.current)) {
      // keep track of the initial streak count to use in the claim view so we avoid using the latest one fetched after submitting
      initialStreakCount.current = streakCount;
    }
  }, [streakCount]);

  useEffect(() => {
    if (!applovinRewardButtonEnabled) dispatch(fetchApplovinZapAllowance());
  }, [applovinRewardButtonEnabled]);

  useEffect(() => {
    if (errorStreakCount) {
      toastError(errorStreakCount);
      goBack();
    }
  }, [errorStreakCount]);

  useEffect(() => {
    dispatch(fetchPollResults(polls.todaysPoll?.id));
  }, []);

  useEffect(() => {
    if (!polls.results) return;
    if (polls.statuses?.[polls.todaysPoll?.id]?.amount) {
      setSubmittedAnswer(true);
      const answer = polls.statuses?.[polls.todaysPoll.id]?.answer;
      if (answer !== undefined && answer !== null) setSelectedAnswer(answer);
      setShowHomeButton(true);
      setOldAnswer(true);
    }
    setLoading(false);
  }, [polls?.results, polls.statuses]);

  useEffect(() => {
    if (!polls.results) return;
    const resultsOBJ = polls.results.results;
    if (
      resultsOBJ?.A.count === 0 &&
      resultsOBJ?.B.count === 0 &&
      resultsOBJ?.C.count === 0 &&
      resultsOBJ?.D.count === 0 &&
      submittedAnswer
    ) {
      polls?.todaysPoll?.id && dispatch(fetchPollResults(polls.todaysPoll.id));
    } else {
      calculatePercents();
    }
  }, [polls?.results]);
  const answers = Object.keys(polls?.todaysPoll || [])
    .filter((key) => key.startsWith('answer_choice_'))
    .sort()
    .map((key) => polls?.todaysPoll[key]);

  const calculatePercents = () => {
    const results = ['A', 'B', 'C', 'D']
      .filter((key) => key in polls.results.results)
      .map((key) => polls.results.results[key].count);
    const sum = results.reduce((a, b) => a + b, 0);
    const newPercentages = results.map((num) => (num / sum) * 100);
    isNumber(newPercentages[0]) && setPercentages(newPercentages);
  };

  const calculatePercentWidth = (width, percent) => {
    if (!percent || !width) return 0;
    const anserWidth = (percent / 100) * width;
    return anserWidth;
  };

  const handleLayout = (e, index) => {
    setAnswerHeights({ ...answerHeights, [index]: e.nativeEvent.layout.height });
    setAnswerWidths({ ...answerWidths, [index]: e.nativeEvent.layout.width });
  };

  const handleSubmit = async () => {
    if (selectedAnswer === null) return;
    try {
      setIsSubmitting(true);
      const advertiserId = await getAdId();
      const { visitorId } = await getVisitorData();
      const res = await dispatch(
        submitPollResult({
          pollQuestionId: polls.todaysPoll.id,
          answer: selectedAnswer,
          fullAnswer: answers[selectedAnswer],
          question: polls?.todaysPoll?.question,
          advertiserId,
          appsflyerId,
          visitorId,
          streakCount: internalStreakCount,
        })
      );

      if (res) {
        try {
          showInterstitial();
        } catch (err) {
          console.log('[polls] Error loading interstitial Add', err);
        }
        setNewSubmission(true);
        refetchPollStreak();
        setClaimView(true);
        setTimeout(() => {
          setShowHomeButton(true);
        }, 2000);
      }
      setIsSubmitting(false);
    } catch (err) {
      console.log('Error when submitting poll: ', err);
      setIsSubmitting(false);
    }
  };

  const handleClaim = async () => {
    try {
      if (selectedAnswer === null || isClaiming || claimed || !canClaim) return;
      setIsClaiming(true);
      const advertiserId = await getAdId();
      const { visitorId } = await getVisitorData();
      const res = await dispatch(
        claimPollResult({
          pollResultId: pollStatus?.resultId,
          pollQuestionId: polls.todaysPoll.id,
          advertiserId,
          appsflyerId,
          visitorId,
          payoutAmount: pollStatus?.amount,
        })
      );
      if (res) {
        setClaimView(false);
        setClaimed(true);
      }
      setIsClaiming(false);
    } catch (err) {
      console.log('Error on claiming: ', err);
      setIsClaiming(false);
    }
  };

  const totalVotes = () => {
    let total = pollResultsCount;
    if (!oldAnswer) total += 1;
    return numberWithCommas(total.toString());
  };

  const handleGoHome = () => {
    goBack();
    newSubmission && setPromptWithDelay(PromptType.Rate);
  };

  return (
    <ScreenWrapperContainer bgImage={pollsBg} bgColor="transparent">
      {claimView && (
        <AnimationWrapper
          $screenWidth={screenWidth}
          $screenHeight={screenHeight}
          entering={FadeIn.duration(600)}
          exiting={FadeOut}
        >
          <StyledVideo
            source={cloudVideo}
            shouldPlay
            isLooping
            contentFit="cover"
            style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0 }}
          />
        </AnimationWrapper>
      )}
      <TopPadding />
      <NavBarContainer
        iosBackButtonColor={colors.white}
        titleColor={colors.white}
        isTransparentBackground
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={colors.white}
        customIOSBackAction={handleGoHome}
        leftIconOnPress={handleGoHome}
      />
      <Wrapper theme={theme}>
        {claimView ? (
          <>
            {fetchingStatusOfCurrentPoll && <ActivityIndicator size="large" style={{ marginTop: 100 }} />}
            {!fetchingStatusOfCurrentPoll && (
              <ClaimContainer entering={FadeIn} exiting={FadeOut} style={{ marginTop: isAtLastStepOfStreak ? 60 : 10 }}>
                <Animated.View entering={ZoomInEasyDown.springify().stiffness(100).delay(500)}>
                  <CupImage source={cupImg} />
                </Animated.View>
                <ClaimContainerContent entering={FadeIn.delay(800).duration(400)}>
                  <ClaimTitle>
                    {isAtLastStepOfStreak
                      ? `You earned ${pollAmount} sats!`
                      : `Day ${internalStreakCount === 1 ? 1 : 2} complete!`}
                  </ClaimTitle>
                  {!isAtLastStepOfStreak && (
                    <>
                      <ClaimDesc>Earn rewards when you complete the daily poll for 3 days in a row.</ClaimDesc>
                      <DayImage source={internalStreakCount === 1 ? day1Img : day2Img} />
                      {applovinRewardButtonEnabled && isAndroid && <ClaimDesc2>Want sats now?</ClaimDesc2>}
                    </>
                  )}
                  {isAtLastStepOfStreak && (
                    <>
                      <Streak>{`${internalStreakCount} day streak!`}</Streak>
                      <ClaimDesc>Keep up your daily streak and earn rewards every day!</ClaimDesc>
                    </>
                  )}
                  <ClaimButtonsWrapper $moreSpace={isAtLastStepOfStreak}>
                    {isAtLastStepOfStreak && (
                      <AnimatedTouchable disabled={isClaiming} onPress={() => handleClaim()}>
                        <ClaimButton $appLovinEnabled={applovinRewardButtonEnabled}>
                          {isClaiming ? <ActivityIndicator color="white" /> : <ClaimButtonText>Claim!</ClaimButtonText>}
                        </ClaimButton>
                      </AnimatedTouchable>
                    )}
                    {applovinRewardButtonEnabled && isAndroid && (
                      <ApplovinButtonRewards onPressCallback={isAtLastStepOfStreak ? () => handleClaim() : null}>
                        <WatchVideoBtnWrapper>
                          <HatWrapper>
                            <WatchVideoHat testID={POLLS_WATCH_VIDEO_BUTTON}>
                              <SatsAmountLabel>{applovinPayoutAmount}</SatsAmountLabel>
                              <SatsLabel> sats</SatsLabel>
                            </WatchVideoHat>
                          </HatWrapper>
                          <MagicButton
                            disableOpacity
                            label="Watch Video"
                            bg={colors.white}
                            iconType={REMIX}
                            iconName={ICONS.RMX_PLAY_FILL}
                            iconSize={12}
                            iconBg={colors.lime}
                            height={50}
                          />
                        </WatchVideoBtnWrapper>
                      </ApplovinButtonRewards>
                    )}
                  </ClaimButtonsWrapper>
                  {!isAtLastStepOfStreak && (
                    <AnimatedTouchable
                      onPress={() => {
                        setClaimView(false);
                      }}
                    >
                      <ReturnHome>See results</ReturnHome>
                    </AnimatedTouchable>
                  )}
                </ClaimContainerContent>
              </ClaimContainer>
            )}
          </>
        ) : (
          <PollContainer>
            {loading || isLoadingPollStreak ? (
              <ActivityIndicator size={18} color={colors.magicBlue} />
            ) : (
              <>
                {!submittedAnswer ? (
                  <BaseText>Answer and earn sats!</BaseText>
                ) : canClaim ? (
                  <>
                    <RowCenteredContainer>
                      <BoldText>You earned </BoldText>
                      <Icon color={theme.colors.bitcoinLogo} size={18} name={ICONS.RMX_BITCOIN} type={REMIX} />
                      {polls.statuses[polls.todaysPoll?.id]?.amount && <BoldText>{pollStatus.amount} sats</BoldText>}
                    </RowCenteredContainer>
                    <BoldText>on streak day {streakCount}!</BoldText>
                  </>
                ) : (
                  <BoldText>{`Day ${streakCount} complete!`}</BoldText>
                )}

                <ButtonsContainer>
                  {pollStatus?.claimed === false && submittedAnswer && !claimed && canClaim && (
                    <MagicButton
                      label="Claim your sats"
                      onPress={handleClaim}
                      isLoading={isClaiming}
                      iconName={ICONS.ARROW_RIGHT}
                    />
                  )}
                </ButtonsContainer>
                <QuestionText>{polls.todaysPoll?.question}</QuestionText>
                {!!(submittedAnswer && validAnswers.has(String(polls?.results?.trivia_correct_answer))) && (
                  <AnswerText>{`Answer: ${answers?.[polls?.results?.trivia_correct_answer]}`}</AnswerText>
                )}
                {percentages?.length > 1 &&
                  !!(submittedAnswer && pollResultsCount) &&
                  !!percentages[0] &&
                  !Number.isNaN(percentages[0]) && <BaseText>{`Total votes: ${totalVotes()}`}</BaseText>}
                <Polls>
                  {answers.map(
                    (answer, index) =>
                      answer && (
                        <PollAnswer
                          onLayout={(e) => handleLayout(e, index)}
                          disabled={submittedAnswer}
                          key={answer}
                          onPress={() => setSelectedAnswer(index)}
                        >
                          {!!(submittedAnswer && answerWidths[index] && percentages[index]) && (
                            <PercentageBar
                              height={answerHeights[index]}
                              width={calculatePercentWidth(answerWidths[index], percentages[index])}
                            />
                          )}
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {!submittedAnswer && (
                              <Check $checked={selectedAnswer === index}>
                                {selectedAnswer === index && (
                                  <Icon name={ICONS.RMX_CHECK} color={colors.white} type={REMIX} size={10} />
                                )}
                              </Check>
                            )}
                            <PollText>{truncate(answer, submittedAnswer ? 22 : 28)}</PollText>
                            {submittedAnswer && selectedAnswer === index && (
                              <Check $checked>
                                {selectedAnswer === index && (
                                  <Icon name={ICONS.RMX_CHECK} color={colors.white} type={REMIX} size={10} />
                                )}
                              </Check>
                            )}
                          </View>
                          {submittedAnswer && percentages?.length > 1 && (
                            <Percent>
                              {Number.isNaN(percentages[index].toFixed(0)) ? 0 : percentages[index].toFixed(0)}%
                            </Percent>
                          )}
                        </PollAnswer>
                      )
                  )}
                </Polls>
                {!submittedAnswer && (
                  <ButtonContainer>
                    {isSubmitting ? <ActivityIndicator /> : <Button onPress={handleSubmit} text="Submit"></Button>}
                  </ButtonContainer>
                )}
                <BaseText>
                  {submittedAnswer ? `Next poll in ${formatTomorrow()}` : `Expires in ${formatTomorrow()}`}
                </BaseText>
                <RowCenteredContainer>
                  <PrimaryLabel>We show ads so you get better rewards</PrimaryLabel>
                </RowCenteredContainer>
              </>
            )}
          </PollContainer>
        )}
        {!claimView && <AppLovinMrecBanner wrapperStyle={{ marginBottom: spacing.base * 4 }} />}
        {showHomeButton && !claimView && !fetchingStatusOfCurrentPoll && !isLoadingPollStreak && (
          <HomeButtonContainer>
            <Button onPress={handleGoHome} text="Return Home"></Button>
          </HomeButtonContainer>
        )}
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
