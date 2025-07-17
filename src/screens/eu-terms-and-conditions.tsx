/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import FastImage from '@d11/react-native-fast-image';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components';
import styled from 'styled-components/native';

// Components
import { Button } from '../components/atoms/button';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { TopPadding } from '../components/atoms/top-padding';
import { Icon } from '../components/icon';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Constants
import { PRIMARY_BUTTON, TRANSPARENT_BUTTON } from '../constants/buttons';
import { DISCLOSURES_LINKS_MAP } from '../constants/compliance';
import { ICONS } from '../constants/icons';
import { RESIZE_CONTAIN } from '../constants/image';
import { HOME_ROUTE, WEB_VIEW_ROUTE } from '../constants/routes';
import { TERMS_AND_CONDITIONS_BTN_ID } from '../constants/tests';
import { navigate } from '../router/navigation-service';
import { colors, spacing, typo, vars } from '../theme';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Actions
import { setHasDeclinedEuTerms, submitDisclosureAgreements } from '../actions/compliance';

// Utils
import { filterAuthDisclosureIds, setEuTermsDeclined } from '../utils/compliance';
import { toastError } from '../utils/toast';

// Selectors
import { selectAccountJurisdictionId, selectOutstandingDisclosures } from '../selectors/account';
import { selectIsFetchingDisclosures } from '../selectors/compliance';

// Assets
import btcSparkleWarning from '../assets/images/btc-sparkle-warning.png';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { formatDateToString } from '../utils/datetime';

// Analytics
import { trackOutstandingTerms } from '../analytics/mixpanel/events';

const Wrapper = styled.ScrollView`
  padding: ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const InnerWrapper = styled.View`
  flex: 1;
  justify-content: space-between;
`;

const Header = styled(PrimaryLabel)`
  font-size: ${typo.size.large2}px;
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

const Prompt = styled(PrimaryLabel)`
  text-align: center;
  margin-bottom: ${spacing.base * 4}px;
  font-size: ${typo.size.medium2}px;
`;

const TermsItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${({ theme }) => theme.colors.background8};
  padding: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius * 2}px;
  margin-bottom: ${spacing.base}px;
`;

const BottomDesc = styled(PrimaryLabel)`
  text-align: center;
  margin-bottom: ${spacing.base * 3.5}px;
  font-size: ${typo.size.tiny}px;
`;

const TermsLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.small}px;
`;

const WarningContainer = styled.View`
  align-items: center;
  margin-top: -${spacing.base * 3}px;
  margin-bottom: ${spacing.base * 3}px;
`;

const WarningImage = styled(FastImage)`
  width: 100px;
  height: 100px;
  border-radius: 50px;
`;

const WarningTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.large2}px;
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

const WarningText = styled(PrimaryLabel)`
  text-align: center;
  line-height: 20px;
  font-size: ${typo.size.regular}px;
`;

const WarningTextBold = styled(WarningText)`
  font-family: ${typo.main.whyteBold};
  margin-bottom: ${spacing.base * 2}px;
`;

export const AuthTermsAndConditionsScreen = () => {
  const dispatch = useAppDispatch();

  const disclosures = useSelector(selectOutstandingDisclosures);
  const deadlineDate = disclosures?.[0]?.due_date || '';
  const isFetchingDisclosures = useSelector(selectIsFetchingDisclosures);
  const userJurisdiction = useSelector(selectAccountJurisdictionId);
  const theme = useTheme();

  useAndroidBackButton();

  useEffect(() => {
    trackOutstandingTerms({ jurisdiction: userJurisdiction, deadline_date: deadlineDate });
  }, []);

  const [isDeclined, setIsDeclined] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const disclosureIds = filterAuthDisclosureIds(disclosures);

  const handleAgree = useCallback(async () => {
    if (!disclosureIds) return toastError('There was an issue. Please try again');

    setIsSubmitting(true);

    await dispatch(submitDisclosureAgreements({ disclosureIds }));

    setIsSubmitting(false);
  }, [disclosureIds]);

  const handleDecline = useCallback(async () => {
    if (isDeclined) {
      await setEuTermsDeclined();
      dispatch(setHasDeclinedEuTerms({ hasDeclined: true }));
      navigate(HOME_ROUTE);
    } else {
      setIsDeclined(true);
    }
  }, [isDeclined, deadlineDate]);

  const handleDeadlineDate = useCallback(() => {
    if (deadlineDate) return ` before ${formatDateToString(deadlineDate)}`;
    return '';
  }, [deadlineDate]);

  const renderWarningContent = () => (
    <WarningContainer>
      <WarningImage source={btcSparkleWarning} resizeMode={RESIZE_CONTAIN} />
      <WarningTitle>Warning!</WarningTitle>
      <WarningTextBold>{`You must accept the new terms and\nconditions${handleDeadlineDate()}`}</WarningTextBold>
      <WarningText>
        If you don't accept, your account will be closed, and funds will only be accessible via
        customer support.
        {'\n\n'}
        If you decline, please remove your funds{handleDeadlineDate()}.
      </WarningText>
    </WarningContainer>
  );

  const renderNormalContent = () => (
    <>
      <Header>Updates to Terms</Header>
      <Prompt>{'Please review and accept to\ncontinue using ZBD.'}</Prompt>
    </>
  );

  return (
    <ScreenWrapperContainer>
      <TopPadding />
      <Wrapper contentContainerStyle={{ flexGrow: 1 }}>
        {isDeclined ? renderWarningContent() : renderNormalContent()}
        <InnerWrapper>
          {isFetchingDisclosures ? (
            <ActivityIndicator size='large' color={colors.blackBlue} />
          ) : (
            <>
              <View>
                {disclosures?.map((disclosure) => (
                  <TermsItem
                    key={disclosure.id}
                    onPress={() =>
                      navigate(WEB_VIEW_ROUTE, {
                        uri: DISCLOSURES_LINKS_MAP[disclosure.id] || disclosure.content_uri,
                      })
                    }
                  >
                    <TermsLabel>{disclosure.name}</TermsLabel>
                    <Icon name={ICONS.CHEVRON_RIGHT} size={20} color={theme.colors.textPrimary} />
                  </TermsItem>
                ))}
              </View>
              <View>
                <BottomDesc>
                  By tapping 'Agree', you are acknowledging that you have reviewed and are accepting
                  the above documents.
                </BottomDesc>
                <Button
                  type={PRIMARY_BUTTON}
                  testID={TERMS_AND_CONDITIONS_BTN_ID}
                  accessibilityLabel={TERMS_AND_CONDITIONS_BTN_ID}
                  label='Agree'
                  isLoading={isSubmitting || !disclosureIds}
                  onPress={handleAgree}
                  style={{ marginBottom: spacing.base }}
                />
                <Button
                  type={TRANSPARENT_BUTTON}
                  label='Decline'
                  onPress={handleDecline}
                  labelStyles={{ color: theme.colors.textPrimary }}
                />
              </View>
            </>
          )}
        </InnerWrapper>
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
