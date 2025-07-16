/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { CommonActions } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useTheme } from 'styled-components/native';

// Components
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TransactionReportItem } from '../components/transaction-report-item';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';

// Constants
import { HOME_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';
import { spacing } from '../theme';

// Utils
import { vibrate } from '../utils/vibrate';
import { navigator } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

const PAGE_TITLE = 'Report';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    paddingBottom: 5 * spacing.base,
  },
});

type Props = {
  route: Record<string, any>;
  navigation: Record<string, any>;
};
export const SendingReportScreen = ({ route, navigation }: Props) => {
  useAndroidBackButton();
  const theme = useTheme();

  useEffect(() => {
    vibrate(200);
    setTimeout(() => {
      vibrate(200);
    }, 500);
  }, []);

  const close = () => {
    const resetStack = navigator.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: HOME_ROUTE }],
      })
    );
    navigation.dispatch(resetStack);
  };

  const renderCard = (type, data) => {
    let title = type === 'success' ? 'Sent' : "Couldn't send";
    if (data.destination) {
      title += ` to ${data.destination}`;
    }
    const message = type === 'error' ? data.message : 'Payment sent successfully!';
    return <TransactionReportItem type={type} key={data.destination} title={title} message={message} />;
  };

  const { payload } = route.params;
  const { error, success } = payload;
  const noErrors = !error || !Array.isArray(error) || error.length === 0;
  const noSuccesses = !success || !Array.isArray(success) || success.length === 0;
  const showFallback = noErrors && noSuccesses;
  const fallback = (
    <>
      <SectionTitle label="Success" />
      <TransactionReportItem
        type={'success'}
        message={'All payments were sent successfully. You can now close this screen.'}
        title={'Payments have been sent!'}
      />
    </>
  );
  return (
    <ScreenWrapperContainer style={[styles.wrapper, { backgroundColor: theme.colors.applicationInfoBackground }]}>
      <NavBarContainer title={PAGE_TITLE} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={close} />
      <ScrollView contentContainerStyle={[styles.content, { backgroundColor: theme.colors.applicationInfoBackground }]}>
        <TopPadding />
        {showFallback && fallback}
        {!noErrors && (
          <>
            <SectionTitle label="Error" />
            {error.map((err) => renderCard('error', err))}
          </>
        )}
        {!noSuccesses && (
          <>
            <SectionTitle label="Success" />
            {success.map((err) => renderCard('success', err))}
          </>
        )}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
