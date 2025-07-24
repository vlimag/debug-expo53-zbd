import React, { PropsWithChildren } from 'react';

import { RenderOptions, render } from '@testing-library/react-native';
import { PreloadedStateShapeFromReducersMapObject } from 'redux';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components/native';
import { QueryClient, QueryClientProvider } from 'react-query';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MenuProvider } from 'react-native-popup-menu';

// Redux store
import { AppStore, setupStore } from '../src/store';
import { RootState } from '../src/types/redux';

// Initial redux states
import { initialState as initialStateFiat } from '../src/reducers/fiat';
import { initialState as initialStateGifs } from '../src/reducers/gifs';
import { initialState as initialStateGames } from '../src/reducers/games';
import { initialState as initialStateZbdgg } from '../src/reducers/zbdgg';
import { initialState as initialStateTheme } from '../src/reducers/theme';
import { initialState as initialStateWallet } from '../src/reducers/wallet';
import { initialState as initialStatePolls } from '../src/reducers/polls';
import { initialState as initialStateInvoice } from '../src/reducers/invoice';
import { initialState as initialStateSettings } from '../src/reducers/settings';
import { initialState as initialStateAccount } from '../src/reducers/account';
import { initialState as initialStateVoucher } from '../src/reducers/voucher';
import { initialState as initialStateBitstamp } from '../src/reducers/bitstamp';
import { initialState as initialStateKeyboard } from '../src/reducers/keyboard';
import { initialState as initialStateAppSetting } from '../src/reducers/app-setting';
import { initialState as initialStatePeerPayment } from '../src/reducers/peer-payment';
import { initialState as initialStateDeeplinking } from '../src/reducers/deeplinking';
import { initialState as initialStateInAppBottomSheet } from '../src/reducers/in-app-bottom-sheet';
import { initialState as initialStateConnectedApps } from '../src/reducers/connected-apps';
import { initialState as initialStateLinkedAccounts } from '../src/reducers/linked-accounts';
import { initialState as initialStateIdVerification } from '../src/reducers/id-verification';
import { initialState as initialStateLightningAddress } from '../src/reducers/lightning-address';
import { initialState as initialStateSystemNotifications } from '../src/reducers/system-notifications';
import { initialState as initialStateAppLovin } from '../src/reducers/applovin';
import { initialState as initialStateTimeLeftCardManager } from '../src/reducers/time-left-card-manager';
import { initialState as initialStateNetworkManager } from '../src/reducers/network-manager';
import { initialState as initialCompliance } from '../src/reducers/compliance';
import { TapResearchProvider } from '../src/providers/tap-research-provider';
import { initialStateEvents } from '../src/reducers/events';

export const initialAppState: RootState = {
  compliance: initialCompliance,
  fiat: initialStateFiat,
  gifs: initialStateGifs,
  games: initialStateGames,
  polls: initialStatePolls,
  zbdgg: initialStateZbdgg,
  theme: initialStateTheme,
  wallet: initialStateWallet,
  invoice: initialStateInvoice,
  account: initialStateAccount,
  voucher: initialStateVoucher,
  applovin: initialStateAppLovin,
  keyboard: initialStateKeyboard,
  bitstamp: initialStateBitstamp,
  settings: initialStateSettings,
  appSetting: initialStateAppSetting,
  peerPayment: initialStatePeerPayment,
  deeplinking: initialStateDeeplinking,
  connectedApps: initialStateConnectedApps,
  idVerification: initialStateIdVerification,
  networkManager: initialStateNetworkManager,
  linkedAccounts: initialStateLinkedAccounts,
  inAppBottomSheet: initialStateInAppBottomSheet,
  lightningAddress: initialStateLightningAddress,
  timeLeftCardManager: initialStateTimeLeftCardManager,
  systemNotifications: initialStateSystemNotifications,
  events: initialStateEvents,
};

// as allows the user to specify other things such as initialState, store.
interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries'> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState,
    // Automatically create a store instance if no store was passed in
    store = setupStore({
      ...initialAppState,
      ...(preloadedState as object),
    } as PreloadedStateShapeFromReducersMapObject<RootState>),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): JSX.Element {
    const queryClient = new QueryClient();

    return (
      <SafeAreaProvider>
        <Provider store={store}>
          <MenuProvider>
            <TapResearchProvider apiToken="test" userIdentifier="test">
              <QueryClientProvider client={queryClient}>
                <ThemeProvider theme={store.getState().theme}>
                  <NavigationContainer>{children}</NavigationContainer>
                </ThemeProvider>
              </QueryClientProvider>
            </TapResearchProvider>
          </MenuProvider>
        </Provider>
      </SafeAreaProvider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}
