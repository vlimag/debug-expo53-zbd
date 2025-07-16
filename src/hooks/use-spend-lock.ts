/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { useSelector } from 'react-redux';
import { useCallback, useState } from 'react';

// Hooks
import { usePreferences } from './query/usePreferences';

// Selectors
import { selectWalletStatus } from '../selectors/wallet';
import { selectAccountUserId } from '../selectors/account';

// Constants
import { WALLET_STATE } from '../constants/compliance';
import { MAGNETO_USER_PREFERENCES } from '../constants/queries';
import { USER_PREFERENCES_KEY_CACHE_KEY } from '../constants/cache';
import { PASS_KYC_ROUTE } from '../constants/routes';

// Hooks
import { useIsIdVerified } from './useIsIdVerified';

// Utils
import { queryClient } from '../utils/react-query';
import { getUserPreferences } from '../services/api';
import CacheService from '../services/cache';
import { navigateCloseSheet } from '../router/navigation-service';

export const useSpendLock = () => {
  const userId = useSelector(selectAccountUserId);
  const { preferences } = usePreferences();
  const userIsIdVerified = useIsIdVerified();
  const [isCheckingKycStatus, setIsCheckingKycStatus] = useState(false);
  const [spendLockModalVisible, setSpendLockModalVisible] = useState(false);

  const walletStatus = useSelector(selectWalletStatus);

  const needsKyc = preferences?.kyc_required;
  const userOnSpendLock = walletStatus === WALLET_STATE.SPEND_LOCK;

  const fetchUserPreferences = useCallback(async () => {
    const response = await getUserPreferences();
    if (response?.data?.success) {
      return response.data.data || {};
    }
  }, []);

  const navigateKYC = useCallback(() => navigateCloseSheet(PASS_KYC_ROUTE), []);

  const onCloseSpendLockModal = useCallback(() => setSpendLockModalVisible(false), []);

  const showSpendLockModal = useCallback(() => setSpendLockModalVisible(true), []);

  /**
   * This function exists to handle the case of a user in spend_lock state while having a
   * stale response from user_preferences, in which case if the user never restarts the app
   * they will be stuck in the spend lock modal vs going through KYC as specified
   * by the "kyc_required" column in user_preferences.
   *
   * This should only be called if the user is on spend_lock and they have not ID verified
   * and kyc_required is false.
   *
   * Assuming the conditions above are true, it should be called whenever the user tries to cashout.
   */
  const recheckKycStatus = useCallback(async () => {
    setIsCheckingKycStatus(true);
    const shouldRefetch = await CacheService.isOlderThanMinutes(USER_PREFERENCES_KEY_CACHE_KEY, 1);
    if (!shouldRefetch) {
      setSpendLockModalVisible(true);
      setIsCheckingKycStatus(false);
      return;
    }
    try {
      const result = await fetchUserPreferences();
      queryClient.setQueryData([MAGNETO_USER_PREFERENCES, userId], result);
      await CacheService.setValue(USER_PREFERENCES_KEY_CACHE_KEY, Date.now());

      if (result.kyc_required) navigateKYC();
      else setSpendLockModalVisible(true);
    } catch {
      setSpendLockModalVisible(true);
    } finally {
      setIsCheckingKycStatus(false);
    }
  }, [fetchUserPreferences, userId, navigateKYC, setSpendLockModalVisible]);

  const result: {
    spendLockShouldKyc: boolean;
    spendLock: boolean;
    spendLockPending: boolean;
    recheckKycStatus: (() => void) | null;
    isCheckingKycStatus: boolean;
    spendLockModalVisible: boolean;
    onCloseSpendLockModal: () => void;
    showSpendLockModal: () => void;
  } = {
    spendLockShouldKyc: false,
    spendLock: false,
    spendLockPending: false,
    recheckKycStatus: null,
    isCheckingKycStatus,
    spendLockModalVisible,
    onCloseSpendLockModal,
    showSpendLockModal,
  };

  if (userOnSpendLock) {
    if (userIsIdVerified) {
      // does not allow spending and shows pending state
      result.spendLockPending = true;
    } else if (needsKyc) {
      // does not allow spending and forces KYC on cashout actions
      result.spendLockShouldKyc = true;
    } else {
      // does not allow spending
      result.recheckKycStatus = recheckKycStatus;
      result.spendLock = true;
    }
  }

  return result;
};
