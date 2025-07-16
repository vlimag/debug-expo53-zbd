import { View } from 'react-native';
import moment from 'moment-timezone';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { NavBarContainer } from '../../containers/nav-bar';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { BonusMultiplier, BonusTextFavorite, EarnCard, Star } from '../../components/earn/earn-card';
import { EarnOutOfOrderCard } from '../../components/earn/earn-out-of-order-card';
import { MagicButton } from '../../components/atoms/buttons/magic-button';
import { TopPadding } from '../../components/atoms/top-padding';
import { TimeLeftCard } from '../../components/time-left-card';
import { BoldLabel, PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { AppLovinMrecBanner } from '../../components/earn/applovin/applovin-mrec-banner';
import { AnimatedTouchable } from '../../components/animated-touchable';

// Constants
import { ICONS } from '../../constants/icons';
import { colors, spacing, vars } from '../../theme';
import { SURVEYS_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { RESIZE_CONTAIN } from '../../constants/image';

// Selectors
import { selectFingerpringData } from '../../selectors/fingerprint';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useTapResearch } from '../../providers/tap-research-provider';
import { useOfferwallAction } from '../../hooks/useOfferwallAction';
import { useAds } from '../../hooks/query/useAds';

// Utils
import { goBack } from '../../router/navigation-service';

// Types
import { OfferwallType } from '../../types/earn/common';
import { EarnConfigType } from '../../types/api';
import { OfferwallLocationEnum } from '../../types/earn';

// Assets
import bullet1 from '../../assets/images/icons/bullet-1.png';
import bullet2 from '../../assets/images/icons/bullet-2.png';
import bullet3 from '../../assets/images/icons/bullet-3.png';
import star from '../../assets/images/earn/star.png';

// Styled Components
const Wrapper = styled.ScrollView`
  flex: 1;
  padding: ${spacing.base * 3}px 0;
`;

const InnerWrapper = styled.View`
  flex: 1;
  gap: ${spacing.base}px;
  padding: ${spacing.base * 3}px;
`;

const SectionTitle = styled(PrimaryLabel)`
  font-size: 20px;
  text-align: center;
  margin-top: ${spacing.base * 2}px;
`;

const OutterInstructionsContainer = styled.View`
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ theme }) => theme.colors.background8};
  margin-top: ${spacing.base}px;
  padding: ${spacing.base * 2}px 0;
`;

const InstructionContainer = styled.View`
  padding: ${spacing.base * 2}px;
  flex-direction: row;
`;

const InnerInstructionContainer = styled.View`
  border-radius: 8px;
  flex: 1;
  margin-left: 6px;
`;

const InstructionTitle = styled(BoldLabel)`
  font-size: 16px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const InstructionText = styled(PrimaryLabel)`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-top: ${spacing.base}px;
`;

const SurveyCard = styled(AnimatedTouchable)<{ $marginTop: number }>`
  flex-direction: row;
  justify-content: space-between;
  height: 80px;
  align-items: center;
  padding: ${spacing.base * 2}px;
  margin-bottom: ${spacing.base * 1.5}px;
  margin-top: ${({ $marginTop }) => $marginTop}px;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: 8px;
  box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.1);
`;

const SurveyCardText = styled(BoldLabel)`
  font-size: 16px;
`;

const CardLeftWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const SurveyLogo = styled.Image`
  width: 45px;
  height: 45px;
  border-radius: 200px;
  margin-right: 6px;
`;

const InstructionIcon = styled.Image`
  margin-right: ${spacing.base}px;
  width: 30px;
  height: 30px;
`;

const CommunityFavoriteWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  height: 27px;
  padding: 0px 10px 0px 4px;
  border-radius: 40px;
  background: ${colors.magicBlue};
  align-self: flex-start;
  position: absolute;
  z-index: 1;
  left: ${spacing.base * 2}px;
  top: -14px;
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: -9px;
  height: 17px;
`;

export const SurveysScreen = () => {
  const { handleClick } = useOfferwallAction({ location: OfferwallLocationEnum.Surveys });

  const { placement } = useTapResearch();
  const { data: adsConfig, isError, refetch } = useAds();
  const { surveys } = adsConfig || {};
  const { mustRetryFingerprint } = useSelector(selectFingerpringData);
  const [sortedSurveys, setSortedSurveys] = useState<EarnConfigType[] | null>(null);

  useEffect(() => {
    if (surveys && Array.isArray(surveys)) {
      if (placement) return setSortedSurveys(surveys);
      setSortedSurveys(surveys.filter((survey) => survey.offerwall !== OfferwallType.tap));
    }
  }, [surveys]);

  useAndroidBackButton();
  const theme = useTheme();

  const hasPromo = useCallback((survey: EarnConfigType) => {
    return survey.promo_data
      ? moment.utc().isBetween(moment.utc(survey.promo_data?.start_date), moment.utc(survey.promo_data?.end_date))
      : false;
  }, []);

  const CommunityFavoriteMemo = useMemo(
    () => (
      <CommunityFavoriteWrapper>
        <Star source={star} />
        <BonusTextFavorite>Community Favorite</BonusTextFavorite>
      </CommunityFavoriteWrapper>
    ),
    []
  );

  return (
    <ScreenWrapperContainer testID={SURVEYS_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        animated
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={theme.colors.textPrimary}
        isTransparentBackground
        title="Surveys"
      />
      <TopPadding />
      {isError || mustRetryFingerprint ? (
        <EarnOutOfOrderCard onRetry={refetch} />
      ) : (
        <Wrapper contentContainerStyle={{ paddingBottom: spacing.base * 7 }}>
          <View style={{ paddingTop: 16 }}>
            <EarnCard type={OfferwallType.surveys} isFirstCard={true} index={0} noActions hidePromo />
          </View>
          <InnerWrapper>
            {sortedSurveys?.map((survey, index) => (
              <SurveyCard
                onPress={() => handleClick({ type: survey.offerwall })}
                key={`survey-card-${survey.offerwall}`}
                $marginTop={spacing.base * (hasPromo(survey) || index === 0 ? 1 : 0)}
              >
                {hasPromo(survey) ? (
                  <>
                    <BonusMultiplier
                      endDate={new Date(survey.promo_data?.end_date).toString()}
                      bonus={survey.promo_data?.bonus_amount}
                      style={{
                        left: spacing.base * 2,
                        backgroundColor: colors.lime,
                      }}
                      labelStyle={{ color: colors.blackBlue }}
                    />
                    <TimeLeftCardWrapper
                      small
                      endDate={new Date(survey.promo_data?.end_date)}
                      style={{ top: -spacing.base }}
                    />
                  </>
                ) : index === 0 ? (
                  CommunityFavoriteMemo
                ) : null}
                <CardLeftWrapper>
                  <SurveyLogo resizeMode={RESIZE_CONTAIN} source={{ uri: survey.card_icon_url }} />
                  <SurveyCardText>{survey.card_title}</SurveyCardText>
                </CardLeftWrapper>
                <MagicButton
                  wrapperStyle={{ borderWidth: 0 }}
                  onPress={() => handleClick({ type: survey.offerwall })}
                  label="Earn"
                  width={82}
                  bg={colors.magicBlue}
                  labelColor={colors.white}
                />
              </SurveyCard>
            ))}

            <AppLovinMrecBanner />

            <SectionTitle>About Surveys</SectionTitle>

            <OutterInstructionsContainer>
              <InstructionContainer>
                <InstructionIcon source={bullet1} resizeMode={RESIZE_CONTAIN} />
                <InnerInstructionContainer>
                  <InstructionTitle>Data Sharing</InstructionTitle>
                  <InstructionText>
                    Your answers will be anonymously shared with the survey provider, and they won’t have access to any
                    of your personal information.
                  </InstructionText>
                </InnerInstructionContainer>
              </InstructionContainer>

              <InstructionContainer>
                <InstructionIcon source={bullet2} resizeMode={RESIZE_CONTAIN} />
                <InnerInstructionContainer>
                  <InstructionTitle>Screenouts</InstructionTitle>
                  <InstructionText>
                    A screenout happens if you don’t meet the criteria to take the survey. This will happen less as you
                    take more surveys and we get to know you better.
                  </InstructionText>
                </InnerInstructionContainer>
              </InstructionContainer>

              <InstructionContainer>
                <InstructionIcon source={bullet3} resizeMode={RESIZE_CONTAIN} />
                <InnerInstructionContainer>
                  <InstructionTitle>Tell the Truth</InstructionTitle>
                  <InstructionText>
                    If you answer untruthfully or click through surveys too quickly, your account will be flagged as
                    fraudulent. Too many flags, and your account will be suspended.
                  </InstructionText>
                </InnerInstructionContainer>
              </InstructionContainer>
            </OutterInstructionsContainer>
          </InnerWrapper>
        </Wrapper>
      )}
    </ScreenWrapperContainer>
  );
};
