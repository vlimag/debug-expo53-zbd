import React from 'react';
// Test utils
import { renderWithProviders } from '../../.jest/store';
import { waitFor } from '../../.jest/wait-for-override';

// Components
import App from '../../App';
import { BlogIOS } from '../screens/main-tabs/blog-ios';

jest.setTimeout(30000);
jest.mock('react-native-sensitive-info', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));
jest.mock('@react-native-firebase/dynamic-links', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    // eslint-disable-next-line no-promise-executor-return
    getInitialLink: jest.fn(() => new Promise((resolve) => resolve(false))),
    onLink: jest.fn(),
  })),
}));
jest.mock('@react-native-firebase/messaging', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    setBackgroundMessageHandler: jest.fn(),
    setAutoInitEnabled: jest.fn(),
    // eslint-disable-next-line no-promise-executor-return
    hasPermission: jest.fn(() => new Promise((resolve) => resolve(false))),
    onNotificationOpenedApp: jest.fn(),
    // eslint-disable-next-line no-promise-executor-return
    getInitialNotification: jest.fn(() => new Promise((resolve) => resolve(false))),
    onMessage: jest.fn(),
    onTokenRefresh: jest.fn(),
  })),
}));
jest.mock('expo-font', () => ({
  __esModule: true,
  loadAsync: jest.fn(),
}));
describe('App', () => {
  it('renders without crashing, loads and displays view', async () => {
    const { getByText } = renderWithProviders(
      <>
        <App />
        <BlogIOS />
      </>
    );
    await waitFor(() => expect(getByText('From The Blog')));
  });
});
