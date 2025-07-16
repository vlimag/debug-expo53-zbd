import React, { memo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { getCountry } from 'react-native-localize';
import FastImage from '@d11/react-native-fast-image';
import { animated, useSpring } from '@react-spring/native';

// Selectors
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { selectHasInternet } from '../../selectors/network-manager';
import { selectEmailVerified } from '../../selectors/account';
import { selectRouteName } from '../../selectors/events';
import { selectPolls } from '../../selectors/polls';

// Services
import CacheService from '../../services/cache';

// Utils
import { navigate } from '../../router/navigation-service';
import { toastError } from '../../utils/toast';
import { getAdId } from '../../utils/analytics';

// Constants
import { EarnTab } from '../../constants/earn';
import { colors, spacing, typo } from '../../theme';
import { POLL_ROUTE } from '../../constants/routes';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { verifyEmailForFeature } from '../../constants/messages';
import { POLLS_STATUS_CACHE_KEY } from '../../constants/cache';

// Assets
import checkmark from '../../assets/images/answered_poll.png';

// Components
import { Button } from '../atoms/button';
import { BtnText } from '../atoms/button/styled';
import { NoEarnCard } from '../no-earn-card';

// Hooks
import { useAdsAndPreferences } from '../../hooks/earn-screen/useAdsAndPreferences';
import { useAppsFlyerId } from '../../hooks/use-appsflyer-id';
import { useAppDispatch } from '../../hooks/redux';

// Actions
import { showOfferwall } from '../../actions/mixpanel-specifics';
import { fetchPollConfig, fetchTodaysPoll } from '../../actions/polls';

// Types
import { TrackOfferwallEarnCard } from '../../types/analytics';

// Analytics
import { HighValueClickType, trackAppHighValueClickHelper } from '../../analytics/mixpanel/events';

const LoaderWrapper = styled(Animated.View)`
  margin-bottom: 92px;
  position: relative;
  top: 20px;
`;

const InnerWrapper = styled.View`
  position: relative;
  overflow: hidden;
  justify-content: center;
  margin-right: ${spacing.base * 2}px;
`;

const BottomDesc = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: 17px;
  margin-bottom: 8px;
  font-size: ${typo.size.medium2}px;
  width: 75%;
`;

const ButtonTextWrapper = styled(animated.View)`
  flex-direction: row;
  gap: 5px;
  align-items: center;
  position: absolute;
  align-self: center;
  top: 0px;
`;

const NotAnsweredTextWrapper = styled(animated.View)`
  position: absolute;
  align-self: center;
  top: 0px;
`;

const ButtonContainer = styled.View`
  margin: 30px 0 0 0;
`;

const ContentWrapper = styled.View`
  position: relative;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  top: 4px;
`;

type Props = {
  renderProp: (onClick: () => void) => ReactNode;
};

export const PollSection = memo(({ renderProp }: Props): ReactNode => {
  const dispatch = useAppDispatch();
  const { adsConfig } = useAdsAndPreferences();
  const [location, setLocation] = useState(null);
  const [showPoll, setShowPoll] = useState(false);
  const [answered, setAnswered] = useState(false);
  const polls = useSelector(selectPolls);
  const emailVerified = useSelector(selectEmailVerified);
  const routeName = useSelector(selectRouteName);
  const hasAnsweredRef = useRef(null);
  const [isFetchingTodaysPoll, setIsFetchingTodaysPoll] = useState(true);
  const ranTimeoutRef = useRef(false);
  const { appsflyerId } = useAppsFlyerId();
  const [fetchedPollsRef, setFetchedPollsRef] = useState(false);
  const hasInternet = useSelector(selectHasInternet);

  const fetchPolls = useCallback(async () => {
    const advertiserId = await getAdId();
    dispatch(fetchPollConfig());
    dispatch(
      fetchTodaysPoll({
        advertiser_id: advertiserId,
        appsflyer_id: appsflyerId,
      })
    );
  }, [appsflyerId, dispatch]);

  useEffect(() => {
    if (!polls.isFetchingTodaysPoll && !polls.todaysPoll && !fetchedPollsRef && hasInternet) {
      setFetchedPollsRef(true);
      fetchPolls();
    }
  }, [polls.isFetchingTodaysPoll, polls.todaysPoll, fetchedPollsRef]);

  useEffect(() => {
    // we add a 300ms delay on purpose
    const timeout = setTimeout(() => {
      ranTimeoutRef.current = true;
      if (!polls.isFetchingTodaysPoll) {
        setIsFetchingTodaysPoll(false);
      }
    }, 300);

    if (!polls.isFetchingTodaysPoll && ranTimeoutRef.current) {
      setIsFetchingTodaysPoll(false);
    }

    return () => clearTimeout(timeout);
  }, [polls]);

  const notAnsweredStates =
    answered && !isFetchingTodaysPoll
      ? {
          opacity: 0,
          scale: 0.4,
          delay: !hasAnsweredRef.current ? 300 : 0,
          config: { duration: !hasAnsweredRef.current ? undefined : 0 },
        }
      : { opacity: 1, scale: 1 };

  const answeredStates =
    answered && !isFetchingTodaysPoll
      ? { opacity: 1, delay: !hasAnsweredRef.current ? 500 : 1000, scale: 1, config: { tension: 210, friction: 11 } }
      : { opacity: 0, scale: 2 };

  const notAnsweredSpring = useSpring(notAnsweredStates);
  const answeredSpring = useSpring(answeredStates);

  useEffect(() => {
    setLocation(getCountry());
  }, []);

  useEffect(() => {
    if (!polls?.todaysPoll || !location || !adsConfig) return;
    // this check is so we only animate the texts once the user is back on the home screen
    if (routeName === 'Home') {
      const previousSubmission = polls.statuses[polls.todaysPoll.id]?.status;
      if (hasAnsweredRef.current === null) hasAnsweredRef.current = !!previousSubmission;
      setAnswered(previousSubmission);

      if (polls.todaysPoll) setShowPoll(true);
    }
  }, [polls, location, adsConfig, routeName]);

  const handlePollPress = async () => {
    if (!emailVerified) {
      toastError(verifyEmailForFeature);
      return;
    }
    dispatch(
      showOfferwall({
        earnCard: TrackOfferwallEarnCard.POLL,
      })
    );

    trackAppHighValueClickHelper({
      tab: EarnTab.HOME,
      feature: HighValueClickType.Poll,
      feature_detail: polls?.todaysPoll?.question as string,
    });

    await CacheService.invalidateCache(POLLS_STATUS_CACHE_KEY);

    navigate(POLL_ROUTE);
  };

  if (polls?.error) return null;

  if (!showPoll && renderProp) return <NoEarnCard />;

  if (renderProp) {
    return renderProp(handlePollPress);
  }

  return (
    <InnerWrapper>
      {isFetchingTodaysPoll && (
        <LoaderWrapper entering={FadeIn} exiting={FadeOut}>
          <ActivityIndicator />
        </LoaderWrapper>
      )}
      {isFetchingTodaysPoll ? null : (
        <>
          <Animated.View entering={FadeInDown.delay(200)?.mass(1).damping(13).stiffness(220).springify()}>
            <BottomDesc numberOfLines={3}>{polls.todaysPoll?.question}</BottomDesc>
          </Animated.View>
          <Animated.View entering={FadeIn.delay(400)}>
            <ButtonContainer>
              <Button
                type={PRIMARY_BUTTON}
                onPress={handlePollPress}
                wrapperStyles={{
                  flex: 1,
                }}
              >
                <ContentWrapper>
                  <ButtonTextWrapper
                    style={{
                      transform: [{ scale: answeredSpring.scale }],
                      ...answeredSpring,
                    }}
                  >
                    <FastImage
                      style={{
                        width: 20,
                        height: 20,
                      }}
                      source={checkmark}
                    />
                    <BtnText typeLabelColor={colors.white}>You answered!</BtnText>
                  </ButtonTextWrapper>
                  <NotAnsweredTextWrapper
                    style={{
                      transform: [{ scale: notAnsweredSpring.scale }],
                      ...notAnsweredSpring,
                    }}
                  >
                    <BtnText typeLabelColor={colors.white}>Answer & earn sats</BtnText>
                  </NotAnsweredTextWrapper>
                </ContentWrapper>
              </Button>
            </ButtonContainer>
          </Animated.View>
        </>
      )}
    </InnerWrapper>
  );
});
