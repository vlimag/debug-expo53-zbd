/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { useSelector } from 'react-redux';
import { StyleSheet, Linking, ScrollView } from 'react-native';

// Selectors
import { selectTheme } from '../selectors/theme';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { SectionTitle } from '../components/section-title';
import { TopPadding } from '../components/atoms/top-padding';
import { DetailListItem } from '../components/detail-list-item';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { toastError } from '../utils/toast';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack } from '../router/navigation-service';

// Actions
import { loadWebPageAction } from '../actions/in-app-bottom-sheet';

// Constants / Theme
import { colors, spacing } from '../theme';
import { ICONS } from '../constants/icons';
import { DISCORD_URL } from '../constants/settings';
import { CONTACT_SUPPORT_LINK, ZBD_PRIVACY, ZBD_TERMS } from '../constants/app-links';
import { SUPPORT_SCREEN_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const PAGE_TITLE = 'Help & Support';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.offWhite2,
  },
  content: {
    backgroundColor: colors.offWhite2,
    paddingBottom: 5 * spacing.base,
  },
});

export const SupportScreen = () => {
  const theme = useSelector(selectTheme);
  const dispatch = useAppDispatch();
  useAndroidBackButton();

  function handleURL(url: string) {
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        toastError('Could not open URLs of this type.');
      }
    });
  }

  function handleLoadWebPage(url: string) {
    dispatch(loadWebPageAction(url, 'Contact Support', false));
  }

  return (
    <ScreenWrapperContainer
      testID={SUPPORT_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme?.colors.supportBackground,
        },
      ]}
    >
      <NavBarContainer title={PAGE_TITLE} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.supportBackground,
          },
        ]}
      >
        <TopPadding />
        <SectionTitle label="General" />
        <DetailListItem label="FAQs" value={'Open HelpDesk'} onPress={() => handleURL('https://zeb.gg/help')} />
        <DetailListItem
          label="Help Desk"
          value={'Open Ticket'}
          onPress={() => handleLoadWebPage(CONTACT_SUPPORT_LINK)}
        />
        <DetailListItem label="Live Support" value="Join Discord" onPress={() => handleURL(DISCORD_URL)} />
        <SectionTitle label="Resources" />
        <DetailListItem label="Website" value="zbd.gg" onPress={() => handleURL('https://zbd.gg')} />
        <DetailListItem label="Twitter" value="@zbdapp" onPress={() => handleURL('https://twitter.com/zbdapp')} />
        <SectionTitle label="Legal" />
        <DetailListItem label="Privacy Policy" value="Learn More" onPress={() => handleURL(ZBD_PRIVACY)} />
        <DetailListItem label="Terms Of Use" value="Learn More" onPress={() => handleURL(ZBD_TERMS)} />
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
