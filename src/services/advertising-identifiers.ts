/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import analytics from '@react-native-firebase/analytics';
import { AppEventsLogger } from 'react-native-fbsdk-next';

// Services
import CacheService from './cache';
import { newRelicLog } from './new-relic';
import { getAppsFlyerProps } from './appsflyer';

// Utils
import { getAdId } from '../utils/analytics';
import { processErrorMessage, ProcessErrorMessageType } from '../utils/process-error-message';

// Constants
import { isAndroid, isIOS } from '../constants/is-platform';

// Types
export type AdvertisingIdentifiers = {
  appsflyer_id?: string;
  gaid?: string;
  idfa?: string;
  firebase_app_instance_id?: string;
  facebook_fbclid?: string;
  facebook_anon_id?: string;
};

const CACHE_KEY = 'advertising_identifiers';

const customNrLog = ({
  message,
  error,
  metadata = {},
}: {
  message: string;
  error?: ProcessErrorMessageType;
  metadata?: Record<string, unknown>;
}) => {
  return newRelicLog({
    eventName: 'advertising_id_error',
    message,
    error: processErrorMessage(error),
    metadata: {
      ...metadata,
    },
  });
};

export const collectIdentifiers = async (): Promise<AdvertisingIdentifiers> => {
  const identifiers: AdvertisingIdentifiers = {};

  // Firebase App Instance ID
  try {
    const firebaseId = await analytics().getAppInstanceId();
    if (firebaseId) identifiers.firebase_app_instance_id = firebaseId;
  } catch (error) {
    customNrLog({
      message: 'Failed to get Firebase App Instance ID',
      error,
    });
  }

  // AppsFlyer ID
  try {
    const props = await getAppsFlyerProps();
    if (props?.appsflyer_sdk_uuid) identifiers.appsflyer_id = props.appsflyer_sdk_uuid as string;
  } catch (error) {
    customNrLog({
      message: 'Failed to get AppsFlyer ID',
      error,
    });
  }

  // GAID (Android) / IDFA (iOS)
  try {
    const adId = await getAdId();
    if (adId) {
      if (isAndroid) identifiers.gaid = adId;
      if (isIOS) identifiers.idfa = adId;
    }
  } catch (error) {
    customNrLog({
      message: 'Failed to get Advertising ID',
      error,
    });
  }

  // Facebook Anonymous ID
  try {
    const anonId = await AppEventsLogger.getAnonymousID();
    if (anonId) identifiers.facebook_anon_id = anonId;
  } catch (error) {
    customNrLog({
      message: 'Failed to get Facebook Anonymous ID',
      error,
    });
  }

  return identifiers;
};

const getCachedIdentifiers = async (): Promise<AdvertisingIdentifiers | null> => {
  try {
    return await CacheService.getValue<AdvertisingIdentifiers>(CACHE_KEY);
  } catch (error) {
    newRelicLog({
      eventName: 'advertising_identifiers_cache_get_error',
      message: 'Failed to get cached advertising identifiers',
      error,
    });
    return null;
  }
};

export const cacheIdentifiers = async (identifiers: AdvertisingIdentifiers): Promise<void> => {
  try {
    await CacheService.setValue(CACHE_KEY, identifiers);
  } catch (error) {
    newRelicLog({
      eventName: 'advertising_identifiers_cache_set_error',
      message: 'Failed to cache advertising identifiers',
      error,
    });
  }
};

const hasIdentifiersChanged = (
  oldIdentifiers: AdvertisingIdentifiers | null,
  newIdentifiers: AdvertisingIdentifiers
): boolean => {
  if (!oldIdentifiers) return true;

  const keys: (keyof AdvertisingIdentifiers)[] = [
    'appsflyer_id',
    'gaid',
    'idfa',
    'firebase_app_instance_id',
    'facebook_fbclid',
    'facebook_anon_id',
  ];

  return keys.some((key) => oldIdentifiers[key] !== newIdentifiers[key]);
};

const filterValidIdentifiers = (identifiers: AdvertisingIdentifiers): Record<string, string> =>
  Object.fromEntries(
    Object.entries(identifiers).filter(([, value]) => typeof value === 'string' && value.trim() !== '')
  );

export const processAdvertisingIdentifiers = async (): Promise<AdvertisingIdentifiers | undefined> => {
  try {
    const [cachedIdentifiers, currentIdentifiers] = await Promise.all([getCachedIdentifiers(), collectIdentifiers()]);

    const identifiersChanged = hasIdentifiersChanged(cachedIdentifiers, currentIdentifiers);

    if (!identifiersChanged) return;

    const allIdentifiers = { ...cachedIdentifiers, ...currentIdentifiers };

    return filterValidIdentifiers(allIdentifiers);
  } catch (error) {
    newRelicLog({
      eventName: 'advertising_identifiers_process_error',
      message: 'Error processing advertising identifiers',
      error,
    });
    return null;
  }
};
