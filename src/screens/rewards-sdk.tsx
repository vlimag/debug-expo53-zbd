import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { useRoute } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { Linking } from 'react-native';
import { useTheme } from 'styled-components';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { NavBarContainer } from '../containers/nav-bar';
import { Button } from '../components/atoms/button';
import { TopPadding } from '../components/atoms/top-padding';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';

// Utils
import { goBack, navigate } from '../router/navigation-service';
import { getRewardsSdkData, removeRewardsSdkData } from '../utils/rewards-sdk';
import { trackLinkSdk, trackLinkSdkScreenView } from '../analytics/mixpanel/events';

// Hooks
import { useRewardsSdk } from '../hooks/useRewardsSdk';
import { useAppDispatch } from '../hooks/redux';

// Actions
import { fetchConnectedApps } from '../actions/connected-apps';

// Constants
import { ICONS } from '../constants/icons';
import { ButtonTypes } from '../types/components/atoms/button';
import { HOME_ROUTE } from '../constants/routes';
import { spacing, typo } from '../theme';

// Assets
import zbdIcon from '../assets/images/zbd-blue-sq.png';
import complete from '../assets/images/complete.png';

const ContentContainer = styled.ScrollView`
  flex: 1;
  padding: 0 ${spacing.base * 3}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: 32px;
  text-align: center;
  margin: ${spacing.base}px 0;
  color: ${({ theme }) => theme.colors.listItemText};
  width: 90%;
`;

const GameIconContainer = styled.View`
  margin: ${spacing.base * 4}px 0;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

const CompleteImg = styled.Image`
  width: 142px;
  height: 121px;
`;

const GameIcon = styled.Image`
  width: 80px;
  height: 80px;
  border-radius: ${spacing.base * 2}px;
  margin: 0 ${spacing.base}px;
`;

const ThumbGameIcon = styled.Image`
  width: 32px;
  height: 32px;
  margin: 0;
  margin-bottom: ${spacing.base}px;
`;

const Flex = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 5px;
  margin: 15px 0px 5px;
`;

const InfoBox = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${spacing.base}px;
  width: 100%;
  padding: ${spacing.base * 3}px;
  margin-bottom: ${spacing.base * 3}px;
`;

const InfoText = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteRegular};
  font-size: 17px;
  color: ${({ theme }) => theme.colors.listItemText};
`;

const IconWrapper = styled.View`
  align-items: center;
  max-width: 120px;
  margin: 0 ${spacing.base}px;
`;

const IconLabel = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => theme.colors.listItemText};
  margin-top: ${spacing.base * 2}px;
`;

const ButtonContainer = styled.View`
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: ${spacing.base * 3}px;
  background-color: ${({ theme }) => theme.colors.background};
`;

const ArrowsWrapper = styled.View`
  margin: 0 ${spacing.base}px;
`;

const TextButton = styled(PrimaryLabel)`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.medium}px;
  color: ${({ theme }) => theme.colors.listItemText};
  text-align: center;
  margin-top: ${spacing.base * 2}px;
`;

const PartnerContainer = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 5px;
  margin: 15px 0px 5px;
`;

const FlexGames = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 5px;
`;

export const GameIcons = ({
  noTitles,
  name,
  iconUrl,
  description,
}: {
  noTitles?: boolean;
  name: string;
  iconUrl: string;
  description: string;
}) => {
  const theme = useTheme();
  return (
    name &&
    iconUrl && (
      <FlexGames>
        <PartnerContainer>
          <IconWrapper>
            <GameIcon source={{ uri: iconUrl }} />
            {noTitles ? null : <IconLabel>{description || ''}</IconLabel>}
          </IconWrapper>

          <ArrowsWrapper>
            <Svg width={23} height={43} fill="none">
              <Path
                stroke={theme.colors.textPrimary}
                strokeLinecap="round"
                strokeMiterlimit={10}
                strokeWidth={1.5}
                d="m13.13 1 8.16 8.128-8.16 8.128M2 9.128h18.806M10.161 42.256l-8.16-8.128L10.16 26M21.291 34.127H2.485"
              />
            </Svg>
          </ArrowsWrapper>
        </PartnerContainer>
        <GameIconContainer>
          <IconWrapper>
            <GameIcon source={zbdIcon} />
            {noTitles ? null : <IconLabel>ZBD</IconLabel>}
          </IconWrapper>
        </GameIconContainer>
      </FlexGames>
    )
  );
};

export const RewardsSdkScreen = () => {
  const route = useRoute();
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const {
    rewardsUserId = '',
    appId = '',
    gameIcon = '',
    gameId = '',
    gameName = '',
  } = (route?.params as {
    rewardsUserId?: string;
    appId?: string;
    gameIcon?: string;
    gameId?: string;
    gameName?: string;
  }) || {};

  const [stateAppId, setStateAppId] = useState<{
    appId?: string;
    rewardsUserId?: string;
  }>({
    appId: appId || '',
    rewardsUserId: rewardsUserId || '',
  });
  const [firedScreenView, setFiredScreenView] = useState(false);

  const { data, linkRewards, isLinking, isLinked } = useRewardsSdk({
    ...stateAppId,
    enabled: !!stateAppId.appId && !!stateAppId.rewardsUserId,
  });

  const handleAppId = useCallback(async () => {
    if (!appId) {
      const rewardsSdkData = await getRewardsSdkData();
      rewardsSdkData && setStateAppId(rewardsSdkData);
    }
    removeRewardsSdkData();
  }, []);

  useEffect(() => {
    handleAppId();
  }, [appId]);

  useEffect(() => {
    if (data?.rewardsUserId && !firedScreenView) {
      trackLinkSdkScreenView({
        rewardsUserId: data?.rewardsUserId,
        appId: stateAppId.appId,
        gameIcon,
        gameId,
        gameName,
      });
      setFiredScreenView(true);
    }
  }, [data, firedScreenView, stateAppId]);

  const handleLinkPress = async () => {
    if (data?.rewardsUserId) {
      try {
        const res: {
          success: boolean;
        } = await linkRewards(data.rewardsUserId);
        if (res.success) {
          dispatch(fetchConnectedApps());
          trackLinkSdk({
            rewardsUserId: data.rewardsUserId,
            appId: stateAppId.appId,
            gameIcon,
            gameId,
            gameName,
          });
        }
      } catch (error) {
        console.log('Error linking rewards:', error);
      }
    }
  };

  const handleReturn = () => {
    if (data?.deepLink) {
      Linking.openURL(data.deepLink);
    } else {
      goBack();
    }
  };

  const handleClose = ({ navigateBack }: { navigateBack: boolean }) => {
    if (navigateBack) return navigate(HOME_ROUTE);
    if (data?.deepLink) Linking.openURL(data?.deepLink);

    navigate(HOME_ROUTE);
  };

  return (
    <ScreenWrapperContainer bgColor={theme.colors.background}>
      <NavBarContainer title="Link Gamertag" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
      <TopPadding />
      {isLinked ? (
        <>
          <ContentContainer contentContainerStyle={{ alignItems: 'center' }}>
            <CompleteImg source={complete} />
            <Title>Success!</Title>
            <InfoText>Your account has been linked.</InfoText>
          </ContentContainer>
          <ButtonContainer>
            {data?.deepLink && (
              <Button
                type={ButtonTypes.MAGIC_BLUE_BUTTON}
                label="Return to your game"
                onPress={handleReturn}
                wrapperStyles={{ width: '100%', marginTop: spacing.base * 2 }}
              />
            )}
            <TextButton onPress={() => handleClose({ navigateBack: true })}>Close</TextButton>
          </ButtonContainer>
        </>
      ) : (
        <>
          <ContentContainer contentContainerStyle={{ alignItems: 'center' }}>
            <Title>Link your ZBD account</Title>
            {data?.name && data?.iconUrl && (
              <GameIcons name={data?.name} iconUrl={data?.iconUrl} description={data?.description} />
            )}
            <InfoBox>
              {data?.name && data?.iconUrl && <ThumbGameIcon source={{ uri: data?.iconUrl }} />}
              <InfoText>{`${data?.description} would like to access the following data related to your ZBD account:`}</InfoText>
              <Flex>
                <Svg width={9} height={12} fill="none">
                  <Path
                    fill={theme.colors.textPrimary}
                    d="M8.833 11.916H.167v-1.083a2.708 2.708 0 0 1 2.708-2.708h3.25a2.708 2.708 0 0 1 2.708 2.708v1.083ZM4.5 7.041a3.25 3.25 0 1 1 0-6.5 3.25 3.25 0 0 1 0 6.5Z"
                  />
                </Svg>
                <InfoText style={{ marginLeft: 2, fontSize: 12 }}>ZBD gamertag to send you payments</InfoText>
              </Flex>
            </InfoBox>
          </ContentContainer>
          <ButtonContainer>
            <Button
              type={ButtonTypes.MAGIC_BLUE_BUTTON}
              label="Link game and earn!"
              onPress={handleLinkPress}
              wrapperStyles={{ width: '100%' }}
              loading={isLinking}
            />
            <TextButton onPress={() => handleClose({ navigateBack: true })}>Cancel</TextButton>
          </ButtonContainer>
        </>
      )}
    </ScreenWrapperContainer>
  );
};
