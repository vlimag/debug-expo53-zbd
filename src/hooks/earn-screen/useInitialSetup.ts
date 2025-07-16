import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AppState, Platform } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

// Services
import { setAdjoeUAParams } from '../../services/adjoe';
import { localNotificationService } from '../../services/notifications';

// Utils
import { setHasSignedIn } from '../../utils/user';
import { backHandler } from '../../utils/backHandler';
import { handleIsOauthFlow } from '../../utils/oauth2';
import { goBack } from '../../router/navigation-service';
import { withErrorLogging } from '../../utils/crash-handlers';
import { handleIsSocialAuthFlow } from '../../utils/dynamic-links';
import { handlePNAppLaunch } from '../../utils/notification';

// Actions
import { setUserLocation } from '../../actions/user';
import {
  fetchHubspotLightningProviders,
  fetchHubspotLinkedAccounts,
  fetchUserLNAddresses,
} from '../../actions/account-linking';
import { fetchWallet } from '../../actions/fetch-wallet';
import { fetchBitstampUser } from '../../actions/bitstamp';
import { checkAppVersion } from '../../actions/check-app-versions';
import { fetchPeerPayments } from '../../actions/fetch-peer-payments';

// Selectors
import { selectAppSetting } from '../../selectors/appSetting';
import { selectIsFetchingBitstamp } from '../../selectors/bitstamp';
import { selectAccountOauthType, selectAccountWalletId } from '../../selectors/account';

// Hooks
import { useAppDispatch } from '../redux';
import { useIpAddress } from '../useIpAddress';
import { useAppReturn } from '../useAppReturn';

// Constants
import { TIMER_FETCH_ESSENTIAL_DATA, TIMER_FETCH_NON_ESSENTIAL_DATA } from '../../constants/earn';
import { BITSTAMP_TYPE } from '../../constants/auth';
import { PLATFORM_ANDROID } from '../../constants/platform';

const useInitialSetup = () => {
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const oauthType = useSelector(selectAccountOauthType);
  const userWalletId = useSelector(selectAccountWalletId);
  const { userPropAnalytics } = useSelector(selectAppSetting);
  const isFetchingBTSData = useSelector(selectIsFetchingBitstamp);
  const onForeground = useCallback(() => dispatch(fetchWallet()), [userWalletId]);
  useIpAddress();
  useAppReturn({ onForeground });

  let isFetchingEssentialData: boolean = false;
  const handleBackButtonPressAndroid: (...args: Array<any>) => any = useCallback(() => {
    if (isFocused) return false;
    goBack();
    return true;
  }, [isFocused]);
  const handleCheckAppVersion: (...args: Array<any>) => any = useCallback(async () => {
    await dispatch(checkAppVersion());
  }, []);
  const fetchUserLinkedAccounts: (...args: Array<any>) => any = useCallback(async () => {
    dispatch(fetchUserLNAddresses());
    dispatch(fetchHubspotLinkedAccounts());
    dispatch(fetchHubspotLightningProviders());
  }, []);
  const fetchEssentialData: (...args: Array<any>) => any = useCallback(async () => {
    if (!isFetchingEssentialData) {
      isFetchingEssentialData = true;
      await Promise.all([dispatch(fetchWallet()), dispatch(fetchPeerPayments())]);
      isFetchingEssentialData = false;
    }
  }, [isFetchingEssentialData]);
  const handleBistampUser: (...args: Array<any>) => any = useCallback(() => {
    if (oauthType === BITSTAMP_TYPE && !isFetchingBTSData) {
      dispatch(fetchBitstampUser());
    }
  }, [oauthType, isFetchingBTSData]);
  const handleAppStateChange: (...args: Array<any>) => any = useCallback(
    () => async (state: any) => {
      if (state === 'active') {
        await fetchEssentialData();
        handleCheckAppVersion();
        await localNotificationService.cancelAllLocalNotifications();
        await handleBistampUser();
      }
    },
    []
  );

  const initialSetup = useCallback(() => {
    withErrorLogging(async () => {
      dispatch(setUserLocation());
      backHandler.addEventListener('hardwareBackPress', handleBackButtonPressAndroid);
      // Delaying non-essential operations
      setTimeout(async () => {
        handleIsOauthFlow();
        handleIsSocialAuthFlow();
        handleBistampUser();
        handleCheckAppVersion();
        fetchUserLinkedAccounts();
        handlePNAppLaunch();
        setHasSignedIn();
      }, TIMER_FETCH_NON_ESSENTIAL_DATA);
      setTimeout(() => {
        fetchEssentialData();
      }, TIMER_FETCH_ESSENTIAL_DATA);
    }, 'initialSetup-earnScreen')();
  }, [dispatch]);

  useEffect(() => {
    initialSetup();
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      Platform.OS === PLATFORM_ANDROID &&
        backHandler.removeEventListener?.('hardwareBackPress', handleBackButtonPressAndroid);
      subscription?.remove();
    };
  }, []);

  useEffect(() => {
    userPropAnalytics &&
      setAdjoeUAParams({
        uaNetwork: userPropAnalytics.af_install_media_source || 'Organic',
        uaChannel: userPropAnalytics.af_install_campaign,
      });
  }, [userPropAnalytics]);
};

export default useInitialSetup;
