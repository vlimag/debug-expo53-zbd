/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';
import { Platform, ScrollView, Text, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Actions
import { showOfferwall } from '../actions/mixpanel-specifics';

// Utils & Services
import { goBack, goToUrl, navigate } from '../router/navigation-service';
import { goToBitlabsOffers } from '../utils/bitlabs-sdk';
import { isToggleEnabled } from '../services/unleash';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { NavBarContainer } from '../containers/nav-bar';
import { Button } from '../components/atoms/buttons/button';
import { Icon } from '../components/icon';
import { SurveyOfferBox } from '../components/earn/survey-offer-box';
import { BitlabsLeaderboard } from '../components/earn/bitlabs/bitlabs-leaderboard';

// Constants
import { typo } from '../theme';
import { colors } from '../theme/colors';
import { DARK_THEME } from '../constants/themes';
import { ICONS } from '../constants/icons';
import { PLATFORM_ANDROID } from '../constants/platform';
import { BITLABS_ROUTE, EARN_ROUTE } from '../constants/routes';
import { BITLABS_TYPE } from '../constants/earn';
import { ANALYTICS_EVENTS } from '../constants/analytics';
import { UNLEASH_YZER_BITLABS_SECRET } from '../constants/unleash';

// Assets
import greenCoin from '../assets/images/earn/green-coin.png';
import pinkCoin from '../assets/images/earn/pink-coin.png';
import blueCoin from '../assets/images/earn/blue-coin.png';
import purpleCoin from '../assets/images/earn/purple-coin.png';
import bitlabsPrize from '../assets/images/earn/bitlabs-prize.png';
import bitlabsPrizeDark from '../assets/images/earn/bitlabs-prize-dark.png';
import bitlabsSparkle from '../assets/images/earn/bitlabs-sparkle.png';
import bitlabsSurveyBox from '../assets/images/earn/bitlabs-survey-box.png';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useAppDispatch } from '../hooks/redux';
import { useBitlabs } from '../hooks/useBitlabs';

const Container = styled(ScrollView)`
  flex: 1;
  padding: 20px;
`;

const Header = styled.Text`
  text-align: center;
  font-size: 28px;
  margin-bottom: 10px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CoinImage = styled(FastImage)`
  width: 21px;
  height: 21px;
  left: -2px;
`;

const FirstPrize = styled.View`
  align-items: center;
  width: 100%;
  margin: 15px 0px;
`;

const Desc = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  line-height: 21px;
`;

const PrizeText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: 12px;
`;

const PrizeAmount = styled.Text`
  font-size: 18px;
  font-family: ${typo.main.whyteBold};
  font-weight: bold;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const BoldText = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const PrizeListContainer = styled.View`
  flex-direction: row;
  justify-content: space-around;
  padding: 20px 0;
`;

const PrizeItem = styled.View`
  align-items: center;
`;

const AdditionalPrizes = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
`;

const AdditionalPrizesText = styled.Text`
  text-align: center;
  margin-left: 5px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const SecretText = styled.Text`
  text-align: center;
  margin-top: 30px;
  margin-bottom: 5px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Module = styled.View`
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.background7};
`;

const DisclaimerWrapper = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  padding-bottom: 30px;
  margin-top: 20px;
`;

const Disclaimer = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const DisclaimerLink = styled(Disclaimer)`
  text-decoration-line: underline;
`;

const FAQ = styled.Text`
  font-family: ${typo.main.whyteBold};
  text-align: center;
  margin-bottom: 10px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Arrow = styled.Text`
  color: ${colors.magicBlue};
`;

const ButtonsContainer = styled.View`
  margin: 20px;
  flex-direction: row;
  justify-content: space-between;
`;

const StyledButton = styled(Button)`
  flex: 1;
`;

type Props = {
  route: Record<string, any>;
};

export const BitlabsContestScreen = ({ route }: Props) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [showSecret, setShowSecret] = useState(false);
  const userId = useSelector(selectAccountUserId);
  useAndroidBackButton();
  const { surveys } = useBitlabs();

  const checkToggle = async () => {
    const showSecret = await isToggleEnabled(UNLEASH_YZER_BITLABS_SECRET);
    setShowSecret(showSecret);
  };

  useEffect(() => {
    checkToggle();
    if (!route.params?.adsConfig) return;
    const ads = Object.keys(route.params?.adsConfig)
      .filter((key) => key.startsWith('placement_'))
      .map((key) => route.params?.adsConfig[key]);
    // Redirect back to Earn screen if it's a bot
    const bitlabsIncluded = ads.includes(BITLABS_TYPE);
    if (!bitlabsIncluded) navigate(EARN_ROUTE);
  }, []);
  const prizes = [
    {
      coin: greenCoin,
      place: '2nd place',
      amount: '$500',
    },
    {
      coin: pinkCoin,
      place: '3rd place',
      amount: '$350',
    },
    {
      coin: blueCoin,
      place: '4th place',
      amount: '$250',
    },
    {
      coin: purpleCoin,
      place: '5th place',
      amount: '$150',
    },
  ];

  const goToBitlabsOfferwall = async () => {
    !!showOfferwall &&
      dispatch(
        showOfferwall({
          offerWall: ANALYTICS_EVENTS.PROVIDER.BITLABS,
        })
      );

    navigate(BITLABS_ROUTE);
  };

  const handleFAQ = () => {
    goToUrl('https://zebedeeio.notion.site/ZBD-s-Bitlabs-Contest-FAQ-6da35086e5274ba2b6ebc9d1a1d91127?pvs=4', 'FAQ');
  };

  const handleRules = () => {
    goToUrl(
      'https://zebedeeio.notion.site/ZBD-s-Bitlabs-Contest-Official-Rules-135e83980fad4fed951aeaa7be89f722',
      'Rules'
    );
  };

  const handleBitlabsSupport = () => {
    goToUrl('https://bitlabssupport.zendesk.com/hc/en-us/requests/new', 'Bitlabs Support');
  };

  const renderLink = (text, callback) => {
    return <DisclaimerLink onPress={callback}>{text}</DisclaimerLink>;
  };

  return (
    <ScreenWrapperContainer>
      <NavBarContainer leftIconOnPress={goBack} leftIconName={ICONS.ARROW_LEFT} title="Back" />
      <TopPadding />
      <Container>
        <Module>
          <Header>Bitlabs Sats Spree!</Header>

          <Desc>
            Earn the most sats on Bitlabs through games, surveys, and offers before Dec 31st for a chance to win big!
          </Desc>

          <FirstPrize>
            <FastImage
              style={{
                width: 233,
                height: 102,
              }}
              source={theme.type === DARK_THEME ? bitlabsPrizeDark : bitlabsPrize}
            />
          </FirstPrize>

          <PrizeListContainer>
            {prizes.map((prize, index) => (
              <PrizeItem key={index}>
                <CoinImage source={prize.coin} />
                <PrizeText>{prize.place}</PrizeText>
                <PrizeAmount>{prize.amount}</PrizeAmount>
              </PrizeItem>
            ))}
          </PrizeListContainer>

          <AdditionalPrizes>
            <FastImage
              style={{
                width: 21,
                height: 27,
              }}
              source={bitlabsSparkle}
            />
            <AdditionalPrizesText>
              Plus
              <PrizeAmount
                style={{
                  fontSize: 12,
                }}
              >
                {' '}
                $2,750{' '}
              </PrizeAmount>
              in additional prizes!
            </AdditionalPrizesText>
          </AdditionalPrizes>

          {showSecret && (
            <SecretText>
              Christmas Hunters: words 5, 6, and 7 are in order:
              <BoldText> Later</BoldText>, the
              <BoldText> alien </BoldText>
              was
              <BoldText> mad </BoldText>
              at itself for not earning Sats on Bitlabs.
            </SecretText>
          )}
        </Module>

        <BitlabsLeaderboard />

        <TouchableOpacity onPress={handleFAQ}>
          <FAQ>
            Contest FAQ <Arrow>&#x2192;</Arrow>
          </FAQ>
        </TouchableOpacity>

        <Header
          style={{
            marginVertical: 20,
          }}
        >
          Get started to win
        </Header>
        {surveys?.slice(0, 3).map((survey) => (
          <SurveyOfferBox
            key={survey.id}
            inverseColor
            image={bitlabsSurveyBox}
            icon={survey.category?.icon_url}
            name={survey.category?.name}
            title="Take a Survey"
            time={survey.loi}
            amount={survey.value}
            isContest
          />
        ))}

        <DisclaimerWrapper>
          <Text
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
            }}
          >
            <Disclaimer>
              {`By taking a survey or completing an offer you are automatically entered into the Bitlabs Contest. Your contest ranking is determined by the total sats you earn. Prizes will be paid in Bitcoin, reflecting its market value at the time of the payout in February 2024. Note that a post-contest reconciliation may adjust your final leaderboard position. To be eligible for the prizes, you must have an identity-verified ZBD App account, and be resident in one of the following countries: US, CH, DE, AU, CA, NL, ES, FR, IT, SE, and BE. NO PURCHASE is required to participate. The contest closes on December 31st, 2023, at 11:59 pm EST. Void where prohibited. Check the `}
            </Disclaimer>
            {renderLink('offical rules', handleRules)}
            <Disclaimer>
              {' '}
              for more details. For help with any Bitlabs survey or offer, please contact Bitlabs{' '}
            </Disclaimer>
            {renderLink('here', handleBitlabsSupport)}
            <Disclaimer>
              {`.\n \n This contest is sponsored by ZBD and is in no way affiliated with ${
                PLATFORM_ANDROID === Platform.OS ? 'Google.' : 'Apple.'
              }`}
            </Disclaimer>
          </Text>
        </DisclaimerWrapper>
      </Container>

      {PLATFORM_ANDROID === Platform.OS ? (
        <ButtonsContainer>
          <StyledButton onPress={goToBitlabsOfferwall} text="Get started to win!" />
        </ButtonsContainer>
      ) : (
        <ButtonsContainer>
          <StyledButton
            style={{
              marginRight: 5,
            }}
            onPress={goToBitlabsOfferwall}
            text="See Surveys"
          />
          <StyledButton
            style={{
              marginLeft: 5,
            }}
            onPress={() => goToBitlabsOffers(userId)}
            text="See Offers"
            rightIcon={<Icon name={ICONS.EXTERNAL_LINK} color={colors.white} size={14} />}
          />
        </ButtonsContainer>
      )}
    </ScreenWrapperContainer>
  );
};
