import React, { memo, useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { View } from 'react-native';
import moment from 'moment';

// Hooks
import { useTapResearch } from '../../../providers/tap-research-provider';
import { useOfferwallAction } from '../../../hooks/useOfferwallAction';
import { useAds } from '../../../hooks/query/useAds';

// Components
import { BoldLabel, PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { MagicButton } from '../../atoms/buttons/magic-button';
import { AnimatedTouchable } from '../../animated-touchable';

// Types
import { OfferwallType } from '../../../types/earn/common';
import { EarnConfigType } from '../../../types/api';
import { OfferwallLocationEnum } from '../../../types/earn';

// Constants
import { colors, spacing, typo } from '../../../theme';
import { RESIZE_CONTAIN } from '../../../constants/image';

// Assets
import BTCSideways from '../../../assets/images/bitcoin-sideways.png';

const SurveyCard = styled(AnimatedTouchable)<{ $marginTop: number }>`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: ${spacing.base}px;
  margin-top: ${spacing.base}px;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 8px;
  box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.1);
`;

const Header = styled(PrimaryLabel)`
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  margin: ${spacing.base}px 0 ${spacing.base / 2}px;
  font-size: ${typo.size.middle}px;
`;

const SurveyCardText = styled(BoldLabel).attrs({
  numberOfLines: 1,
  ellipsizeMode: 'tail',
})`
  font-size: 16px;
  flex-shrink: 1;
`;

const CardLeftWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  flex: 1;
`;

const SurveyLogo = styled.Image`
  width: 45px;
  height: 45px;
  border-radius: 200px;
  margin-right: 6px;
`;

export const SurveysMiddleCard = memo(() => {
  const { placement } = useTapResearch();
  const { data: adsConfig } = useAds();
  const { surveys } = adsConfig || {};
  const [sortedSurveys, setSortedSurveys] = useState<EarnConfigType[] | null>(null);
  const { handleClick } = useOfferwallAction({ location: OfferwallLocationEnum.Earn });

  useEffect(() => {
    if (surveys) {
      let sorted = surveys.sort((a, b) => a.order - b.order);
      // FIlter tap if no placements
      if (!placement) sorted = sorted.filter((survey) => survey.offerwall !== OfferwallType.tap);
      setSortedSurveys(sorted);
    }
  }, [surveys, placement]);

  const hasPromo = useCallback((survey: EarnConfigType) => {
    return survey.promo_data
      ? moment.utc().isBetween(moment.utc(survey.promo_data?.start_date), moment.utc(survey.promo_data?.end_date))
      : false;
  }, []);

  const handleRender = useCallback(() => {
    if (!sortedSurveys) return;
    return (
      sortedSurveys?.[0] && (
        <>
          <Header>For you</Header>
          <SurveyCard onPress={() => handleClick({ type: sortedSurveys[0].offerwall })}>
            <CardLeftWrapper>
              <SurveyLogo resizeMode={RESIZE_CONTAIN} source={{ uri: sortedSurveys[0].card_icon_url }} />
              <SurveyCardText>{sortedSurveys[0].card_title}</SurveyCardText>
            </CardLeftWrapper>
            <MagicButton
              wrapperStyle={{ borderWidth: 0, paddingRight: 12 }}
              onPress={() => handleClick({ type: sortedSurveys[0].offerwall })}
              label={hasPromo(sortedSurveys[0]) ? `${sortedSurveys[0].promo_data?.bonus_amount}x bonus` : 'Earn Now'}
              leftImage={BTCSideways}
              width={'auto'}
              bg={colors.lime}
              labelColor={colors.blackBlue}
            />
          </SurveyCard>
        </>
      )
    );
  }, [sortedSurveys, placement]);

  return <View>{handleRender()}</View>;
});
