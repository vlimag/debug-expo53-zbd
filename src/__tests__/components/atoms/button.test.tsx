import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import configureMockStore from 'redux-mock-store';
import { Button } from '../../../components/atoms/button';
import { BUTTON_WRAPPER } from '../../../constants/tests';
// Test utils
import { waitFor } from '../../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../../.jest/store';

jest.setTimeout(30000);
const mockStore = configureMockStore()({
  theme: {
    colors: {},
  },
  account: {
    data: {
      id: '1',
    },
  },
});

/* eslint-disable no-undef */
describe('Button component', () => {
  const mockOnPress = jest.fn();
  const defaultProps = {
    disabled: false,
    loading: false,
    label: 'Test Button',
    gutterBottom: 10,
    onPress: mockOnPress,
    icon: null,
    testID: BUTTON_WRAPPER,
  };
  afterEach(() => {
    jest.clearAllMocks();
  });
  it('should render the Button component correctly', () => {
    const { getByTestId } = renderWithProviders(<Button {...defaultProps} />, { store: mockStore });
    const buttonWrapper = getByTestId(BUTTON_WRAPPER);
    expect(buttonWrapper).toBeTruthy();
  });
  it('should call onPress function on button click', async () => {
    const { getByTestId } = renderWithProviders(<Button {...defaultProps} />, { store: mockStore });
    const buttonWrapper = getByTestId(BUTTON_WRAPPER);
    fireEvent.press(buttonWrapper);
    await waitFor(() => expect(mockOnPress).toHaveBeenCalled());
  });
});
