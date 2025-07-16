import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import Intercom from '@intercom/intercom-react-native';
import { SupportMenuScreen } from '../../screens/support-menu';
import { renderWithProviders as render } from '../../../.jest/store';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue('{"visitorId": "mockId"}'),
}));
jest.mock('@intercom/intercom-react-native'); // Mock Intercom

jest.mock('react-native-appsflyer'); // Mock Appsflyer

jest.setTimeout(30000);
describe('Support Menu Screen Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  test('Intercom Chat and Help actions are triggered', async () => {
    const { getByTestId } = render(<SupportMenuScreen />);
    fireEvent.press(getByTestId('chat-panel'));
    expect(Intercom.presentSpace).toHaveBeenCalled();
    fireEvent.press(getByTestId('help-center-panel'));
    expect(Intercom.presentSpace).toHaveBeenCalled();
  });
});
