import React from 'react';
import { Linking, Platform } from 'react-native';
import { fireEvent } from '@testing-library/react-native';

// Screens
import { UpdateAppScreen } from '../../screens/update-app';

// Hooks
import * as redux from '../../hooks/redux';
import { renderWithProviders } from '../../../.jest/store';
import { STORE_APP_URL } from '../../constants/app';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});
jest.mock('../../actions/theme', () => ({
  setDarkTheme: jest.fn(),
}));
jest.mock('../../hooks/redux', () => ({
  useAppDispatch: jest.fn(),
}));

describe('UpdateAppScreen', () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    jest.spyOn(redux, 'useAppDispatch').mockReturnValue(mockDispatch);
  });

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<UpdateAppScreen />);

    expect(getByText('This version of the\nZBD App is no longer\nsupported')).toBeTruthy();
    expect(getByText('Please update your app to access\nall our exciting features')).toBeTruthy();
    expect(getByText('Update the ZBD App')).toBeTruthy();
  });

  it('dispatches setDarkTheme on mount', () => {
    renderWithProviders(<UpdateAppScreen />);

    expect(mockDispatch).toHaveBeenCalledTimes(1);
  });

  it('opens correct URL for Android when update button is pressed', () => {
    Platform.OS = 'android';
    const { getByText } = renderWithProviders(<UpdateAppScreen />);

    const updateButton = getByText('Update the ZBD App');
    fireEvent.press(updateButton);

    expect(Linking.openURL).toHaveBeenCalledWith(STORE_APP_URL);
  });

  it('opens correct URL for iOS when update button is pressed', () => {
    Platform.OS = 'ios';
    const { getByText } = renderWithProviders(<UpdateAppScreen />);

    const updateButton = getByText('Update the ZBD App');
    fireEvent.press(updateButton);

    expect(Linking.openURL).toHaveBeenCalledWith(STORE_APP_URL);
  });
});
