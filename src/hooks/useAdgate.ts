/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Linking, Platform } from 'react-native';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';

// Selectors
import { selectAccountUserId, selectEmailVerified } from '../selectors/account';
import { selectAppsflyerProps } from '../selectors/appSetting';

// Utils & Services
import { toastError } from '../utils/toast';
import { getVisitorData } from '../utils/get-visitor-data';

// Constants
import { verifyEmailForFeature } from '../constants/messages';
import { PLATFORM_IOS } from '../constants/platform';
import { version } from '../../package.json';

const BASE_URL = 'https://wall.adgaterewards.com/naqbqm0/';
const IOS_BASE_URL = 'https://arcade.zbd.app/?';

export const useAdgate = () => {
  const userId = useSelector(selectAccountUserId);
  const emailVerified = useSelector(selectEmailVerified);
  const appsflyerProps = useSelector(selectAppsflyerProps);

  const getBaseAttributes = useCallback(async () => {
    const { visitorId } = await getVisitorData();

    return {
      s2: visitorId,
      s3: version,
      s4: appsflyerProps?.af_latest_media_source || '',
      s5: appsflyerProps?.af_latest_campaign || '',
    };
  }, []);

  const adgateHtml = async () => {
    const baseParams = await getBaseAttributes();
    const params = new URLSearchParams(baseParams).toString();
    const iframeSrc = `${BASE_URL}${userId}?${params}`;
    return `
      <html>
        <head>
        <meta name="viewport" content="width=375, initial-scale=1"> 
        </head>
        <body>
          <iframe  class="mobile-iframe" frameborder="0" src=${iframeSrc} style="position:fixed; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%; border:none; margin:0; padding:0; overflow:hidden; z-index:999999;">Your browser doesn't support iframes</iframe>
        </body>
      </html>
    `;
  };

  const launchAdgate = useCallback(async () => {
    const baseParams = await getBaseAttributes();
    if (!emailVerified) {
      toastError(verifyEmailForFeature);
      return;
    }

    if (Platform.OS === PLATFORM_IOS) {
      const params = new URLSearchParams({ ...baseParams, userId }).toString();
      try {
        await Linking.openURL(`${IOS_BASE_URL}${params}`);
      } catch (err) {
        toastError('Failed to launch Adgate Rewards');
      }
    }
  }, []);
  return {
    launchAdgate,
    adgateHtml,
  };
};
