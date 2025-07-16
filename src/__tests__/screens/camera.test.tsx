import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { Share } from 'react-native';

// Screens
import { Camera } from '../../screens/camera';

// Mock Utils
import { initialAppState, renderWithProviders } from '../../../.jest/store';

jest.mock('expo-image-picker');
jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
}));

jest.mock('react-native/Libraries/Share/Share', () => ({
  share: jest.fn(),
}));

const mockState = { ...initialAppState };
mockState.account.data = { username: 'test' };

describe('Camera Component', () => {
  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<Camera navigation={{}} route={{}} account={{}} />);
    expect(getByText('Scan')).toBeTruthy();
    expect(getByText('My Code')).toBeTruthy();
  });

  it('switches between Scan and My Code panels', () => {
    const { getByText } = renderWithProviders(<Camera navigation={{}} route={{}} account={{}} />, {
      preloadedState: mockState,
    });

    const myCodeButton = getByText('My Code');
    fireEvent.press(myCodeButton);

    expect(getByText('Share QR code')).toBeTruthy();

    const scanButton = getByText('Scan');
    fireEvent.press(scanButton);

    expect(getByText('Scan a QR code')).toBeTruthy();
  });
  it('handles QR code sharing', async () => {
    (Share.share as jest.Mock).mockResolvedValue({ action: 'sharedAction' });

    const { getByText } = renderWithProviders(<Camera navigation={{}} route={{}} account={{}} />, {
      preloadedState: mockState,
    });

    const myCodeButton = getByText('My Code');
    fireEvent.press(myCodeButton);

    const shareButton = getByText('Share QR code');
    fireEvent.press(shareButton);

    await waitFor(() => {
      expect(Share.share).toHaveBeenCalled();
    });
  });
});
