/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Mobile Wallet can not be copied and/or distributed
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import * as unleash from '@ops/zbd-unleash-client';

// Constants
import { unleashConfig } from '../config/unleash';
import { UNLEASH_USER_ID } from '../constants/unleash';

// Utils
import { delay } from '../utils/helpers';

export const initializeUnleash = async () => await unleash.initializeUnleash(unleashConfig);

export const isToggleEnabled = async (toggleName, wait = true): Promise<boolean> => {
  if (wait) await delay(800);
  return (await unleash.isToggleEnabled?.(toggleName)) as boolean;
};

export const isToggleEnabledSmart = async (toggleName, delay = 750, maxChecks = 10): Promise<boolean> => {
  let checkIdCount = 0;

  const checkToggleEnabled = async (): Promise<boolean> => {
    while (checkIdCount < maxChecks) {
      // eslint-disable-next-line no-await-in-loop
      const { [UNLEASH_USER_ID]: userId } = await getContext();
      if (!userId || userId === 'undefined') {
        checkIdCount++;
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => setTimeout(resolve, delay));
        // eslint-disable-next-line no-continue
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
      const res = await unleash.isToggleEnabled?.(toggleName);
      return (res as boolean) ?? false;
    }

    // console.error(`User ID is not set after ${maxChecks} attempts.`);
    return false; // Return false if user ID is not set after N attempts
  };

  return await checkToggleEnabled();
};

export const getVariant = (toggleName) => {
  unleash?.isReady && unleash.getVariant?.(toggleName);
};

export const getContext = async (): Promise<{
  [key: string]: any;
}> => unleash?.isReady && (await unleash.getContext());

export const setSingleContextField = async (field, value) => {
  let checkCount = 0;

  const checkUnleashReady = async () => {
    if (unleash.isReady) {
      const { [field]: ctxField, ...rest } = await getContext();
      delete rest.appName;
      delete rest.environment;

      if (ctxField !== value) {
        await unleash.updateContext({ [field]: value, ...rest });
      }
    } else if (checkCount < 3) {
      checkCount++;
      setTimeout(checkUnleashReady, 500);
    } else {
      console.log('unleash.isReady was not ready after 3 checks.');
    }
  };

  await checkUnleashReady();
};

export const clearContextUserId = () => {
  // @ts-ignore
  unleash?.isReady && unleash.setUserId?.('');
};
