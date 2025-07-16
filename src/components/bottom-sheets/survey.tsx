import React, { useCallback } from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';

// Components
import { SurveyBox } from '../survey-box';

// Actions
import { showOfferwall } from '../../actions/mixpanel-specifics';

// Constants
import { spacing, typo, colors } from '../../theme';
import { ANALYTICS_EVENTS } from '../../constants/analytics';

// Utils
import { closeBottomSheet } from '../../utils/in-app-bottom-sheet';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

const ButtonsWrapper = styled.ScrollView`
  padding: 0 ${spacing.base * 4}px;
`;

const MainWrapper = styled.View`
  height: 800px;
  padding-top: 10px;
  padding-bottom: 30px;
  background-color: ${({ theme }) => theme.colors.bottomSheetBackgroundColor};
`;

const Title = styled.Text`
  font-size: 28px;
  font-family: ${typo.main.whyteSuper};
  line-height: 36px;
  padding-left: 50px;
  padding-right: 50px;
  text-align: center;
  color: ${({ theme }) => theme.colors.feedbackText};
  margin-bottom: 20px;
`;

const LoadingWrapper = styled.View`
  align-items: center;
  padding: ${spacing.base * 5}px;
`;

type Props = {
  surveys: Array<Record<string, any>>;
};

export const SurveysSheet = ({ surveys }: Props) => {
  const dispatch = useAppDispatch();
  const handleEvent = useCallback(
    ({ id, value, loi, category, type }) => {
      dispatch(
        showOfferwall({
          offerWall: ANALYTICS_EVENTS.PROVIDER.BITLABS,
          offerAmount: value,
          surveyTime: loi,
          surveyCategory: category,
          surveyId: id,
          surveyType: type,
        })
      );
      closeBottomSheet();
    },
    [surveys]
  );
  return (
    <MainWrapper>
      <Title>EARN MORE SATS</Title>
      <ButtonsWrapper>
        {!surveys ? (
          <LoadingWrapper>
            <ActivityIndicator size={18} color={colors.magicBlue} />
          </LoadingWrapper>
        ) : (
          surveys.map(({ id, category, type, loi, value, click_url: clickURL }, index) => (
            <Animated.View entering={FadeInDown.delay(80 * index)} key={`survey-box-${index}`}>
              <SurveyBox
                trackEvent={() =>
                  handleEvent({
                    id,
                    value,
                    loi,
                    category: category?.name,
                    type,
                  })
                }
                name={category.name}
                icon={category.icon_url}
                duration={loi}
                uri={clickURL}
                amount={value}
              />
            </Animated.View>
          ))
        )}
      </ButtonsWrapper>
    </MainWrapper>
  );
};
