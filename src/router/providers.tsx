import { useSelector } from 'react-redux';
import { ThemeProvider } from 'styled-components/native';
import Toast from 'react-native-toast-message';
import { PersistGate } from 'redux-persist/integration/react';
import React, { Dispatch, ReactNode, useEffect } from 'react';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { QueryClientProvider } from 'react-query';
import { TapResearchProvider } from '../providers/tap-research-provider';

// Store
import { persistor } from '../store';

// Components
import { InAppBottomSheetComponent } from '../components/in-app-bottom-sheet';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectAccountUserId } from '../selectors/account';

// Actions
import { setLocalStorageTheme } from '../actions/theme';
import { fetchUser } from '../actions/user';

// Utils
import { zebe } from '../utils/zebe';
import { toastConfig } from '../utils/toast';
import { navigate } from './navigation-service';
import { queryClient } from '../utils/react-query';
import { localGetFCMToken, localGetToken } from '../utils/token';
import { checkExpireTimeJwt } from '../utils/check-expire-time-jwt';

// Services
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';
import { setJWTTokenStorage } from '../services/api';
import CacheService from '../services/cache';

// Constants
import { AUTH_HOME_ROUTE } from '../constants/routes';
import { CONFIG_ENV } from '../config/env';

// Types
import { TokenHandled } from '../types/token-handled';
import { useAppDispatch } from '../hooks/redux';
import type { ErrorType } from '../types/error';
import type { UserType } from '../types/account/user';

type Props = {
  children: ReactNode;
  setTokenHandled: Dispatch<TokenHandled>;
};

export const Providers = ({ children, setTokenHandled }: Props) => {
  const theme = useSelector(selectTheme);
  const userId = useSelector(selectAccountUserId);
  const dispatch = useAppDispatch();

  const initRoutine = async () => {
    try {
      // Set theme from LocalStorage if there is one
      dispatch(setLocalStorageTheme());
      // Fetch localStorage JWT Token
      const [err, token] = await zebe(localGetToken());
      if (err) console.log('No Bearer token available.');

      // If token exists
      const hasStoredToken = !!token && token !== 'undefined' && token !== null;
      if (hasStoredToken) {
        // Ensure Bearer token is in all Axios request headers
        setJWTTokenStorage(token as string);
        setOAuth2JWTTokenStorage(token as string);
        setTimeout(async () => {
          // Fetch User details with JWT token
          const [error, user] = (await zebe(dispatch(fetchUser()))) as [ErrorType | null, UserType | null];

          // If Error or no User route to Authenticate
          if (error || !user) {
            checkExpireTimeJwt(token as string);
            setTokenHandled({ handled: true, loggedIn: false });

            console.log('Bearer token is no longer valid. Please login again.');
            return setTimeout(() => navigate(AUTH_HOME_ROUTE), 1000);
          }
          setTokenHandled({ handled: true, loggedIn: true });
        }, 300);
      } else {
        setTokenHandled({ handled: true, loggedIn: false });
      }
    } catch (err) {
      setTokenHandled({ handled: true, loggedIn: false });
    }
  };

  const logDevInfo = async () => {
    if (__DEV__) {
      console.log(`\n##### User ID and FCM Token ###
User ID: ${userId}
FCM Token: ${await localGetFCMToken()}
\n.....`);
    }
  };

  useEffect(() => {
    initRoutine();
  }, []);

  useEffect(() => {
    logDevInfo();
    // Updating or invalidating the userId in the cache
    CacheService.setUserId(userId);
  }, [userId]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <PersistGate loading={null} persistor={persistor}>
          <TapResearchProvider apiToken={CONFIG_ENV.TAP_RESEARCH_API_TOKEN} userIdentifier={userId}>
            <ActionSheetProvider>{children}</ActionSheetProvider>
            <InAppBottomSheetComponent />
          </TapResearchProvider>
        </PersistGate>
        <Toast config={toastConfig} />
      </ThemeProvider>
    </QueryClientProvider>
  );
};
