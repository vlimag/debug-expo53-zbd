import React, { memo, useMemo } from 'react';
import styled, { useTheme } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';

// Constants
import { spacing, typo } from '../../../theme';

// Assets
import lighning from '../../../assets/images/lightning-3d.png';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';
import { useTapResearch } from '../../../providers/tap-research-provider';

// Components
import { Container } from '../survey-offer-box';

// Utils
import { toastError } from '../../../utils/toast';
import { onTapSurveyButtonPressed } from '../../../utils/earn';

// Actions
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Types
import { TrackOfferwallEarnCard } from '../../../types/analytics';

const Wrapper = styled(Container)`
  margin-bottom: 0px;
`;

const SurveyBoxWrapper = styled.View`
  margin: 20px 10px 0px 10px;
`;

const Header = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  font-size: ${typo.size.middle}px;
  margin-bottom: ${spacing.base}px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  flex: 1;
  line-height: 17px;
`;

const DescriptionBold = styled(Description)`
  font-family: ${typo.main.whyteBold};
`;

const InnerWrapperTapResearch = styled.View`
  flex-direction: row;
  gap: 12px;
  padding-right: 20px;
  align-items: center;
`;

export const TapResearchMiddleCard = memo(() => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { placement } = useTapResearch();

  const handleCardPress = async () => {
    dispatch(
      showOfferwall({
        earnCard: TrackOfferwallEarnCard.TAP,
      })
    );
    if (placement) onTapSurveyButtonPressed();
    else toastError('No surveys available');
  };

  const component = useMemo(
    () => (
      <>
        <Header>For you</Header>
        <Wrapper $theme={theme} onPress={handleCardPress}>
          <InnerWrapperTapResearch>
            <FastImage source={lighning} style={{ width: 23, height: 39 }} />
            <Description>
              <DescriptionBold>TapResearch Bonus Bar!</DescriptionBold> Take 3 surveys and earn a mini bonus!
            </Description>
          </InnerWrapperTapResearch>
        </Wrapper>
      </>
    ),
    []
  );

  return <SurveyBoxWrapper>{component}</SurveyBoxWrapper>;
});
