import React from 'react';
import styled from 'styled-components/native';
import { FadeInDown } from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import { ActivityIndicator, Platform, TouchableOpacity } from 'react-native';
import { useTheme } from 'styled-components';

// Selectors
import { selectAccountUserId, selectEmailVerified } from '../../../selectors/account';

// Components
import { Button } from '../../atoms/buttons/button';
import { SurveyOfferBox } from '../survey-offer-box';
import { Icon } from '../../icon';
import { OutterAnimatedCard } from '../default-styles';

// Constants
import { typo, vars, colors } from '../../../theme';
import { BITLABS_CONTEST_ROUTE, BITLABS_ROUTE } from '../../../constants/routes';
import { PLATFORM_ANDROID } from '../../../constants/platform';
import { ICONS } from '../../../constants/icons';
import { ANALYTICS_EVENTS } from '../../../constants/analytics';

// Utils
import { useBitlabs } from '../../../hooks/useBitlabs';
import { navigate } from '../../../router/navigation-service';
import { goToBitlabsOffers } from '../../../utils/bitlabs-sdk';

// Actions
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';

// Assets
import bitlabsContest from '../../../assets/images/earn/bitlabs-contest.png';
import bitlabsSurveyBox from '../../../assets/images/earn/bitlabs-survey-box.png';

const OutterAnimated = styled(OutterAnimatedCard)`
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ $theme }) => $theme.colors.background7};
`;

const InnerWrapper = styled.View`
  position: relative;
  overflow: hidden;
  border-radius: ${vars.borderRadius}px;
  display: flex;
  flex-direction: row;
`;

const TextWrapper = styled.View`
  flex: 1;
  padding: 10px 0px 0px 10px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.large}px;
  margin-bottom: 8px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: 17px;
  margin-bottom: 8px;
`;

const SurveyBoxWrapper = styled.View`
  margin: 10px 10px 0px 10px;
`;

const Details = styled.Text`
  font-family: ${typo.main.whyteBold};
  margin-bottom: 10px;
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
  adsConfig: Record<string, any>;
};

export const BitlabsContest = ({ adsConfig }: Props) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const userId = useSelector(selectAccountUserId);
  const isEmailVerified = useSelector(selectEmailVerified);
  const { surveys, loading } = useBitlabs();

  const goToBitlabsContest = () =>
    navigate(BITLABS_CONTEST_ROUTE, {
      adsConfig,
    });

  const goToBitlabsOfferwall = async () => {
    !!showOfferwall &&
      dispatch(
        showOfferwall({
          offerWall: ANALYTICS_EVENTS.PROVIDER.BITLABS,
        })
      );

    navigate(BITLABS_ROUTE);
  };

  if (!isEmailVerified) return null;
  return (
    <OutterAnimated $theme={theme} entering={FadeInDown}>
      <InnerWrapper activeOpacity={1}>
        <FastImage
          style={{
            width: 93,
            height: 115,
          }}
          source={bitlabsContest}
        />
        <TextWrapper
          style={{
            flex: 1,
          }}
        >
          <Title>Win $1000!</Title>
          <Description>Earn the most sats on Bitlabs before Dec 31st.</Description>
          <TouchableOpacity onPress={goToBitlabsContest}>
            <Details>Contest Details &#x2192;</Details>
          </TouchableOpacity>
        </TextWrapper>
      </InnerWrapper>
      <SurveyBoxWrapper>
        {loading ? (
          <ActivityIndicator
            style={{
              margin: 20,
            }}
            color={colors?.magicBlue}
          />
        ) : (
          <>
            {surveys?.slice(0, 2).map((survey) => (
              <SurveyOfferBox
                key={survey.id}
                image={bitlabsSurveyBox}
                icon={survey.category?.icon_url}
                name={survey.category?.name}
                title="Take a Survey"
                time={survey.loi}
                amount={survey.value}
                isContest
              />
            ))}
          </>
        )}
      </SurveyBoxWrapper>

      {PLATFORM_ANDROID === Platform.OS ? (
        <ButtonsContainer>
          <StyledButton onPress={goToBitlabsOfferwall} text="More surveys & offers" />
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
    </OutterAnimated>
  );
};
