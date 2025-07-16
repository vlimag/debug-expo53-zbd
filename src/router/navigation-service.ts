/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Linking, Platform } from 'react-native';
import { CommonActions, DrawerActions, StackActions, TabActions } from '@react-navigation/native';
import { PROFILE_ROUTE, WEB_VIEW_ROUTE } from '../constants/routes';
import { PLATFORM_IOS } from '../constants/platform';
import { closeBottomSheet } from '../utils/in-app-bottom-sheet';
// eslint-disable-next-line import/no-mutable-exports
export let navigator;

export const setTopLevelNavigator = (navigatorRef: any) => {
  navigator = navigatorRef;
};

export const navigate = (routeName: string, params?: Record<string, any>) => {
  navigator?.dispatch(
    CommonActions.navigate({
      name: routeName,
      params,
    })
  );
};

export const navigateCloseSheet = (name: string, params?: Record<string, any>) => {
  closeBottomSheet();
  navigator?.dispatch(
    CommonActions.navigate({
      name,
      params,
    })
  );
};

export const jumpTo = (name: string, params: Record<string, any>) => TabActions.jumpTo(name, params);

export const closeDrawer = () => {
  navigator?.dispatch(DrawerActions.closeDrawer());
};

// Helper function to navigate to profile
export const openProfile = () => {
  navigator?.navigate(PROFILE_ROUTE);
};

export const goBack = () => {
  navigator?.dispatch(CommonActions.goBack());
};

export const pop = (n: any) => {
  navigator?.dispatch(StackActions.pop(n));
};
// Route utils
export const goToUrl = (
  uri: String,
  title: String = '',
  injectedJS?: String,
  onMessage?: (...args: Array<any>) => any,
  onBackPress?: (...args: Array<any>) => any
) => {
  navigate(WEB_VIEW_ROUTE, {
    uri,
    title,
    injectedJS,
    onMessage,
    onBackPress,
  });
};

const handleLink = (item: Record<string, any>) => {
  if (Platform.OS === PLATFORM_IOS) {
    return item.properties?.['IOS URL']?.url || item.ios_redirect_url || '';
  }

  return item.properties?.['Android URL']?.url || item.android_redirect_url || '';
};

const handleTitle = (item: Record<string, any>) => {
  const notionTitle = item.properties?.['Card Title']?.rich_text.length
    ? item.properties?.['Card Title']?.rich_text?.[0]?.plain_text
    : '';
  const hubDBTitle = item.title;
  return notionTitle || hubDBTitle || '';
};

export const goToMedia = (item: any) => {
  const url = handleLink(item);

  if (item.properties?.['Open Browser']?.checkbox || item.open_external_browser) {
    url && Linking.openURL(url);
    return;
  }

  url && goToUrl(url, handleTitle(item));
};
