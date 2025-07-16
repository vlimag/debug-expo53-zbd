import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { DepositScreen } from '../../screens/deposit';

// Constants
import { US_CODE } from '../../constants/location';
import { LN_ADDRESS_DEPOSIT_ROUTE } from '../../constants/routes';

// Utils
import * as Utils from '../../utils/location';

// Hooks
import * as Hooks from '../../hooks/query/usePreferences';
// Router
import * as navigationServices from '../../router/navigation-service';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
describe('DepositScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<DepositScreen />);
    expect(getByText('DEPOSIT')).toBeDefined();
    expect(getByText('Select a method to deposit sats')).toBeDefined();
    expect(getByText('Binance')).toBeDefined();
    expect(getByText('Lightning Network')).toBeDefined();
    expect(getByText('Lightning Address')).toBeDefined();
  });
  it('handles Binance click correctly', async () => {
    const { getByText } = renderWithProviders(<DepositScreen />);
    const button = getByText('Binance');
    fireEvent.press(button);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalled());
  });
  it('handles LN click correctly', async () => {
    const { getByText } = renderWithProviders(<DepositScreen />);
    const button = getByText('Lightning Network');
    fireEvent.press(button);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalled());
  });
  it('handles LN Address click correctly', async () => {
    const { getByText } = renderWithProviders(<DepositScreen />);
    const button = getByText('Lightning Address');
    fireEvent.press(button);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(LN_ADDRESS_DEPOSIT_ROUTE));
  });
  it('renders Cash App if country is US', async () => {
    jest.spyOn(Hooks, 'usePreferences').mockImplementation(() => ({
      preferences: {
        country: 'US',
      },
      updateUserPreferences: () => {},
      isUpdating: false,
      isLoading: false,
      refetch: () => {},
      error: true,
      isError: true,
    }));
    jest.spyOn(Utils, 'getLocationData').mockImplementation(() =>
      Promise.resolve({
        iso_alpha_2_code: US_CODE,
      })
    );
    const { getByText } = renderWithProviders(<DepositScreen />);
    await waitFor(() => expect(getByText('Cash App')).toBeDefined());
  });
  it('handles Cash App click correctly', async () => {
    const { getByText } = renderWithProviders(<DepositScreen />);
    await waitFor(() => expect(getByText('Cash App')).toBeDefined());
    const button = getByText('Cash App');
    fireEvent.press(button);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalled());
  });
});
