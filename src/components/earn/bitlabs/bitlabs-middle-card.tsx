import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator } from 'react-native';
import { animated, useSpring } from '@react-spring/native';

// Hooks
import { useBitlabs } from '../../../hooks/useBitlabs';

// Constants
import { colors, spacing, typo } from '../../../theme';

// Components
import { SurveyOfferBox } from '../survey-offer-box';

const SurveyBoxWrapper = styled.View`
  margin: 20px 10px 0px 10px;
`;

const Header = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  font-size: ${typo.size.middle}px;
  margin-bottom: ${spacing.base}px;
`;

const InneWrapperBitlabs = styled.View`
  gap: 10px;
`;

export const BitlabsMiddleCard = memo(() => {
  const [isLoading, setIsLoading] = useState(true);
  const { surveys, loading } = useBitlabs();
  /**
   * loading starts as false so we keep track if the hook ever loaded before setting
   * our internal loader to true to ensure the height starts as 60 and not 0
   */
  const everLoadedRef = useRef(loading);

  useEffect(() => {
    if (loading) {
      everLoadedRef.current = true;
    }
    if (!loading && everLoadedRef.current) setIsLoading(false);
  }, [loading]);

  const surveysToShow = useMemo(() => surveys?.slice(0, 2).filter((a) => a.value > 1), [surveys]);

  const wrapperStates =
    surveysToShow?.length || isLoading
      ? { height: isLoading ? 60 : surveysToShow.length === 1 ? 80 : 146 }
      : { height: 0 };

  const wrapperSpring = useSpring(wrapperStates);

  const component = useMemo(
    () => (
      <animated.View style={wrapperSpring}>
        {loading ? (
          <ActivityIndicator
            style={{
              margin: 20,
            }}
            color={colors?.magicBlue}
          />
        ) : surveysToShow?.length ? (
          <>
            {surveysToShow?.length && <Header>For you</Header>}
            <InneWrapperBitlabs>
              {surveysToShow.map((survey) => (
                <SurveyOfferBox
                  key={survey.id}
                  icon={survey.category?.icon_url}
                  name={survey.category?.name}
                  title="Take a Survey"
                  time={survey.loi}
                  amount={survey.value}
                />
              ))}
            </InneWrapperBitlabs>
          </>
        ) : null}
      </animated.View>
    ),
    [surveys, loading]
  );

  return <SurveyBoxWrapper>{component}</SurveyBoxWrapper>;
});
