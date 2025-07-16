/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useMemo, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { View, Linking, Platform, ScrollView } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Constants from 'expo-constants';
import numeral from 'numeral';
import { RefreshControl } from 'react-native-gesture-handler';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { BoldLabel, PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Button } from '../../components/atoms/button';
import { OfferTaskItem } from '../../components/earn/adgate/offer-task-item';
import { Icon } from '../../components/icon';

// Constants
import { ICONS, REMIX } from '../../constants/icons';
import { colors, typo, spacing, vars } from '../../theme';
import { ADGATE_OFFER_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PLATFORM_IOS } from '../../constants/platform';
import { TRANSPARENT_BUTTON, PRIMARY_BUTTON } from '../../constants/buttons';

// Hooks
import { useAdgateOfferHistory } from '../../hooks/query/useAdgateOfferHistory';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';
import { useAppReturn } from '../../hooks/useAppReturn';

// Utils
import { goBack } from '../../router/navigation-service';
import { formatUnixDate, timeLeft } from '../../utils/datetime';
import { addPlural } from '../../utils/string';

// Assets
import coin from '../../assets/images/earn/survey-coin.png';
import placeholderImage from '../../assets/images/earn/bitlabs-survey-box.png';
import promotional from '../../assets/images/earn/promotional.png';
import trophy from '../../assets/images/earn/trophy-v2.png';

const topPaddingSize = 70 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0);

const OfferWrapper = styled.View`
  justify-content: space-between;
  height: 100%;
  padding-top: ${topPaddingSize}px;
`;

const HeaderContainer = styled.View`
  justify-content: center;
  padding: 20px 0 15px 0;
  background-color: ${({ theme }) => theme.colors.background7};
  gap: ${spacing.base * 3}px;
`;

const DetailsContainer = styled.View`
  padding: 14px ${spacing.base * 3}px;
  gap: ${spacing.base * 3}px;
`;

const ButtonContainer = styled.View`
  padding: 5px ${spacing.base * 3}px ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const HeaderDetails = styled.View`
  padding: 0 ${spacing.base * 3}px 10px ${spacing.base * 3}px;
  gap: ${spacing.base * 2}px;
`;

const TopLineDetails = styled.View`
  flex-flow: row;
  gap: ${spacing.base * 2}px;
`;

const TopLineRightWrapper = styled.View`
  justify-content: space-between;
  align-items: flex-start;
`;

const BottomLineDetails = styled.View`
  gap: ${spacing.base}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.medium2}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const SectionTitle = styled(Title)`
  font-size: ${typo.size.medium}px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${({ $small }) => ($small ? typo.size.tiny : typo.size.middle)}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const DisclaimerWrapper = styled.View`
  margin-top: ${spacing.base}px;
  flex-flow: row;
  gap: ${spacing.base / 2}px;
  align-items: center;
`;

const Disclaimer = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const ImageWrapper = styled.View`
  width: 70px;
  height: 69px;
  justify-content: center;
  position: relative;
  background-color: ${colors.white};
  border-radius: ${vars.borderRadius * 1.5}px;
`;

const EarnDetails = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 34px;
  border-radius: ${spacing.base / 1.5}px;
  padding: 6px 8px;
  background: ${colors.lime};
  flex-flow: row;
  gap: 4px;
  flex-wrap: nowrap;
`;

const EarnInner = styled.View`
  align-items: flex-end;
  flex-flow: row;
  gap: 4px;
  height: 20px;
  flex-wrap: nowrap;
`;

const SatsAmount = styled(PrimaryLabel)<{ $crossed?: boolean }>`
  margin-top: 4px;
  font-size: ${typo.size.middle}px;
  font-family: ${({ $crossed }) => ($crossed ? typo.main.whyteRegular : typo.main.whyteBold)};
  line-height: ${typo.size.middle * 1.2}px;
  text-decoration-line: ${({ $crossed }) => ($crossed ? 'line-through' : 'none')};
  color: ${colors.dark};
`;

const Sats = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  line-height: ${typo.size.middle}px;
  color: ${colors.dark};
`;

const SlideImage = styled(FastImage)<{ $edge: boolean }>`
  margin: 0 ${({ $edge }) => ($edge ? 0 : spacing.base)}px;
  border-radius: ${spacing.base}px;
`;

const PromotionalImg = styled(FastImage)`
  width: 17px;
  height: 17px;
  position: absolute;
  z-index: 100;
  top: -8px;
  right: -8px;
`;

const SectionContainer = styled.View`
  gap: ${spacing.base * 1.5}px;
`;

const Requirements = styled.View`
  border-radius: ${spacing.base}px;
  background-color: ${({ theme }) => theme.colors.background7};
  padding: 15px 18px;
`;

const TasksWrapper = styled.View`
  gap: 12px;
`;

const TasksTitleWrapper = styled.View`
  flex-flow: row;
  align-items: center;
  gap: 6px;
`;

const StartedOnContainer = styled.View`
  justify-content: center;
  align-items: center;
  padding: 0 ${spacing.base * 3}px;
`;

const TimeLeftContaioner = styled.View`
  position: absolute;
  right: 0;
`;

const TimeText = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
`;

const SupportButtonText = styled(PrimaryLabel)`
  font-weight: bold;
`;

const LineThrough = styled.Text`
  text-decoration: line-through;
  color: ${({ theme }) => theme.colors.neutralText3};
`;

const parseImageWidthAndHeight = (string: string) => {
  let width;
  let height;
  const match = string.match(/w(\d+)-h(\d+)/);

  if (match && match.length === 3) {
    const origWidth = parseInt(match[1], 10);
    const origHeight = parseInt(match[2], 10);
    if (origWidth > origHeight) {
      height = 136;
      width = (height / origHeight) * origWidth;
    } else {
      height = 200;
      width = (height / origHeight) * origWidth;
    }
    return { width, height };
  }
  return null;
};

const updateEvents = (oldEventsObject, newEventsObject) => {
  return oldEventsObject.map((oldEvent) => {
    const newEvent = newEventsObject.find((event) => event.uuid === oldEvent.uuid);
    if (newEvent) {
      if (oldEvent.status !== newEvent.status) oldEvent.status = newEvent.status;
      if (oldEvent.pending_reason !== newEvent.pending_reasons) oldEvent.pending_reasons = newEvent.pending_reasons;
    }
    return oldEvent;
  });
};

const InstantPayment = ({ confirmation }) => {
  return (
    <Description $small>
      <LineThrough>{confirmation}</LineThrough>
      <BoldLabel> Confirms Instantly</BoldLabel>
    </Description>
  );
};

export const AdgateOfferScreen = ({ route }: { route: Record<string, any> }) => {
  const { item } = route.params;
  const { adgateData } = useLaunchDataAuth();
  const instantPayment = useMemo(() => adgateData?.data?.instantPayment?.isActive, [adgateData]);
  useAndroidBackButton();
  const theme = useTheme();
  const [events, setEvents] = useState(item.events);
  const {
    data: history,
    isFetching: offerHistoryIsFetching,
    refetch: refetchOfferHistory,
  } = useAdgateOfferHistory(item.offer_id || item.id);
  useAppReturn({ onForeground: refetchOfferHistory });

  useEffect(() => {
    if (history && !Array.isArray(history) && 'events' in history && Array.isArray(history.events)) {
      const updatedEvents = updateEvents(events, history.events);
      setEvents(updatedEvents);
    }
  }, [history]);

  const totalAmount = item.total_promotional_points ? item.total_promotional_points : item.total_points;

  const handleUrlOpen = (url: string) => Linking.openURL(url);
  const handlePlayButtonClick = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <ScreenWrapperContainer testID={ADGATE_OFFER_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={theme.colors.textPrimary}
        isTransparentBackground
        title="Back"
        RightComp={() => (
          <View
            style={{
              width: spacing.base * 3,
            }}
          />
        )}
      />
      <OfferWrapper>
        <ScrollView
          refreshControl={<RefreshControl refreshing={offerHistoryIsFetching} onRefresh={refetchOfferHistory} />}
        >
          <HeaderContainer>
            {item.app_metadata?.screenshot_urls?.length && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
              >
                {item.app_metadata.screenshot_urls.map((item, index) => {
                  const { width, height } = parseImageWidthAndHeight(item);
                  return (
                    <SlideImage
                      key={`screnshot-${index}`}
                      source={{ uri: item }}
                      style={{
                        width,
                        height,
                      }}
                      $edge={index === 0 || index === item.app_metadata?.screenshot_urls?.length}
                    />
                  );
                })}
              </ScrollView>
            )}
            <HeaderDetails>
              <TopLineDetails>
                <ImageWrapper>
                  <FastImage
                    style={{
                      width: 70,
                      height: 70,
                      borderRadius: spacing.base,
                    }}
                    resizeMode={RESIZE_CONTAIN}
                    source={{
                      uri: item.icon_url || placeholderImage,
                    }}
                  />
                </ImageWrapper>
                <TopLineRightWrapper>
                  <Title>{item.anchor}</Title>
                  <EarnDetails>
                    {!!item.total_promotional_points && <PromotionalImg source={promotional} />}
                    <FastImage
                      style={{
                        width: 20,
                        height: 21,
                        marginRight: 5,
                      }}
                      resizeMode={RESIZE_CONTAIN}
                      source={coin}
                    />
                    <EarnInner>
                      <SatsAmount $crossed={!!item.total_promotional_points}>
                        {numeral(item.total_points).format('0,0')}
                      </SatsAmount>
                      {!!item.total_promotional_points && (
                        <SatsAmount>{numeral(item.total_promotional_points).format('0,0')}</SatsAmount>
                      )}
                      <Sats>{addPlural('sat', totalAmount)}</Sats>
                    </EarnInner>
                  </EarnDetails>
                </TopLineRightWrapper>
              </TopLineDetails>
              <BottomLineDetails>
                {!!item.description && <Description>{item.description}</Description>}
                {!!item.confirmation_time &&
                  (instantPayment ? (
                    <InstantPayment confirmation={item.confirmation_time} />
                  ) : (
                    <Description>{item.confirmation_time}</Description>
                  ))}
                <DisclaimerWrapper>
                  <Icon name={ICONS.Z_COOL_ALERT} size={18} />
                  <Disclaimer>
                    {instantPayment
                      ? 'Cheating may result in loss of instant confirmations'
                      : 'Rewards need to be confirmed before they’re paid'}
                  </Disclaimer>
                </DisclaimerWrapper>
              </BottomLineDetails>
            </HeaderDetails>
          </HeaderContainer>
          <DetailsContainer>
            {events && events?.length > 0 && (
              <SectionContainer>
                <TasksTitleWrapper>
                  <FastImage
                    style={{
                      width: 12,
                      height: 12,
                    }}
                    resizeMode={RESIZE_CONTAIN}
                    source={trophy}
                  />
                  <SectionTitle>Tasks</SectionTitle>
                  {!!item.hours_left && (
                    <TimeLeftContaioner>
                      <TimeText>Time remaining {timeLeft(item.hours_left)}</TimeText>
                    </TimeLeftContaioner>
                  )}
                </TasksTitleWrapper>
                <TasksWrapper>
                  {events.map((event) => (
                    <OfferTaskItem key={event.uuid} event={event} />
                  ))}
                </TasksWrapper>
              </SectionContainer>
            )}
            {!!item.requirements && (
              <SectionContainer>
                <SectionTitle>Requirements</SectionTitle>
                <Requirements>
                  <Description>{item.requirements}</Description>
                </Requirements>
              </SectionContainer>
            )}
          </DetailsContainer>
          {!!(
            history &&
            !Array.isArray(history) &&
            'started_on' in history &&
            typeof history.started_on === 'number'
          ) && (
            <StartedOnContainer>
              <TimeText>Started on {formatUnixDate(history.started_on)}</TimeText>
            </StartedOnContainer>
          )}
          {!!(
            history &&
            !Array.isArray(history) &&
            'contact_url' in history &&
            typeof history.contact_url === 'string'
          ) && (
            <Button
              contentStyles={{
                padding: 0,
                margin: 0,
              }}
              wrapperStyles={{
                padding: 0,
                marginBottom: 10,
              }}
              type={TRANSPARENT_BUTTON}
              onPress={() => handleUrlOpen(history.contact_url)}
            >
              <SupportButtonText>Contact Support </SupportButtonText>
              <Icon name={ICONS.RMX_ARROW_RIGHT} type={REMIX} color={colors.magicBlue} size={18} />
            </Button>
          )}
        </ScrollView>
        {!!item.click_url && (
          <ButtonContainer>
            <Button label="Play Now" type={PRIMARY_BUTTON} onPress={() => handlePlayButtonClick(item.click_url)} />
          </ButtonContainer>
        )}
      </OfferWrapper>
    </ScreenWrapperContainer>
  );
};
