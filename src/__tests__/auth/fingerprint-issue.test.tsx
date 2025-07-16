import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import RNRestart from 'react-native-restart';

// Screens
import { FingerprintIssueScreen } from '../../screens/auth/fingerprint-issue';

// Mock Utils
import { renderWithProviders } from '../../../.jest/store';

// Services
import * as NewRelic from '../../services/new-relic';

// Utils
import * as Toast from '../../utils/toast';

jest.mock('react-native-restart', () => ({
  restart: jest.fn(),
}));

jest.mock('../../services/new-relic', () => ({
  newRelicLog: jest.fn(),
  NewRelicLogLevel: {
    Error: 'Error',
  },
}));

jest.mock('../../utils/toast', () => ({
  toastError: jest.fn(),
}));

jest.mock('../../hooks/useIntercomBubble', () => ({
  useIntercomBubble: jest.fn(),
}));

describe('FingerprintIssueScreen', () => {
  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<FingerprintIssueScreen />);

    expect(getByText('Device Issue Detected')).toBeDefined();
    expect(
      getByText(
        'We’re having trouble connecting to your device. Please restart the app and attempt to connect again. If the issue persists, consider switching to a different network, or uninstall and reinstall the ZBD App. Should these steps not resolve the problem, please contact customer support.'
      )
    ).toBeDefined();
    expect(getByText('Restart Now')).toBeDefined();
  });

  it('calls RNRestart.restart when "Restart Now" button is pressed', () => {
    const { getByText } = renderWithProviders(<FingerprintIssueScreen />);
    const restartButton = getByText('Restart Now');

    fireEvent.press(restartButton);

    expect(RNRestart.restart).toHaveBeenCalled();
  });

  it('shows error toast when restart fails', () => {
    const error = new Error('Restart failed');
    (RNRestart.restart as jest.Mock).mockImplementationOnce(() => {
      throw error;
    });

    const { getByText } = renderWithProviders(<FingerprintIssueScreen />);
    const restartButton = getByText('Restart Now');

    fireEvent.press(restartButton);

    expect(NewRelic.newRelicLog).toHaveBeenCalledWith({
      error,
      eventName: 'app_restart_error',
      level: 'Error',
      message: 'Failed to restart app',
    });
    expect(Toast.toastError).toHaveBeenCalledWith("We weren't able to restart the app. Please restart it manually.");
  });
});
