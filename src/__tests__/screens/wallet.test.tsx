import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { WalletScreen } from '../../screens';

// Constants
import { ACTIVITY_ROUTE, VOUCHERS_ROUTE, WITHDRAW_ROUTE, CAMERA_ROUTE } from '../../constants/routes';
import { ACTIVITY_TABS } from '../../constants/common';
import { WALLET_STATE_CONFIG_MAP, WALLET_STATE } from '../../constants/compliance';

// Router
import * as navigationServices from '../../router/navigation-service';
import { CAMERA_ICON_ID } from '../../constants/tests';
import { RootState } from '../../types/redux';

// Providewrs
import { TapResearchProvider } from '../../providers/tap-research-provider';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
const navigateCloseSheetSpy = jest.spyOn(navigationServices, 'navigateCloseSheet');
describe('WalletScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <WalletScreen />
      </TapResearchProvider>
    );
    expect(getByText('Redeem Vouchers')).toBeDefined();
    expect(getByText('Transfer Bitcoin')).toBeDefined();
    expect(getByText('Wallet')).toBeDefined();
    expect(getByText('Cash out')).toBeDefined();
    expect(getByText('Buy Gift Cards')).toBeDefined();
  });
  it('renders balance correctly and navigates correctly', async () => {
    const wallet = {
      data: {
        balance: '300000',
        preferredCurrencyBalance: '0.08',
        preferredCurrencyISOCode: 'US',
      },
      error: {},
      isFetching: false,
      isFetchingLimits: false,
      isTransactionsFetching: false,
      limits: {},
    };
    const account = {
      ...initialAppState.account,
      data: { status: WALLET_STATE.ACTIVE },
      userClassConfig: WALLET_STATE_CONFIG_MAP[WALLET_STATE.ACTIVE],
    };
    const initialState: RootState = { ...initialAppState, wallet, account };
    // @ts-ignore
    const store = setupStore(initialState);
    const { getByText, getByTestId } = renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <WalletScreen />
      </TapResearchProvider>,
      {
        store,
      }
    );
    await waitFor(() => expect(getByText('300')).toBeDefined());
    await waitFor(() => expect(getByText('$0.08')).toBeDefined());
    const balanceButton = getByText('300');
    fireEvent.press(balanceButton);
    await waitFor(() =>
      expect(navigateSpy).toHaveBeenCalledWith(ACTIVITY_ROUTE, {
        switchTo: ACTIVITY_TABS.TRANSACTIONS,
      })
    );
    /* const payButton = getByText('Pay/Request');
    fireEvent.press(payButton);
    await waitFor(() => expect(navigateCloseSheetSpy).toHaveBeenCalledWith(CHOOSE_AMOUNT_ROUTE)); */

    const voucheryButton = getByText('Redeem Vouchers');
    fireEvent.press(voucheryButton);
    await waitFor(() => expect(navigateCloseSheetSpy).toHaveBeenCalledWith(VOUCHERS_ROUTE));

    const withdrawButton = getByText('Transfer Bitcoin');
    fireEvent.press(withdrawButton);
    await waitFor(() => expect(navigateCloseSheetSpy).toHaveBeenCalledWith(WITHDRAW_ROUTE));

    const cameraButton = getByTestId(CAMERA_ICON_ID);
    fireEvent.press(cameraButton);
    await waitFor(() => expect(navigateCloseSheetSpy).toHaveBeenCalledWith(CAMERA_ROUTE));

    const giftCardsButton = getByText('Buy Gift Cards');
    fireEvent.press(giftCardsButton);
    await waitFor(() => expect(navigateCloseSheetSpy).toHaveBeenCalled());
  });
});
