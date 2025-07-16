import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import { Button } from '../../../components/atoms/buttons/button';
// Test utils
import { waitFor } from '../../../../.jest/wait-for-override';

jest.setTimeout(30000);
const mockStore = configureMockStore()({
  theme: {
    colors: {},
  },
});

/* eslint-disable no-undef */
describe('Primary Button component', () => {
  const mockOnPress = jest.fn();
  const defaultProps = {
    disabled: false,
    loading: false,
    text: 'Test Custom Button',
    gutterBottom: 10,
    onPress: mockOnPress,
    leftIcon: null,
    rightIcon: null,
    linearGradient: null,
  };
  afterEach(() => {
    jest.clearAllMocks();
  });
  it('should render the Primary Button component correctly', () => {
    const { getByText } = render(
      <Provider store={mockStore}>
        <Button {...defaultProps} />
      </Provider>
    );
    const buttonText = getByText('Test Custom Button');
    expect(buttonText).toBeTruthy();
  });
  it('should call onPress function on custom Primary Button click', async () => {
    const { getByText } = render(
      <Provider store={mockStore}>
        <Button {...defaultProps} />
      </Provider>
    );
    const buttonText = getByText('Test Custom Button');
    fireEvent.press(buttonText);
    await waitFor(() => expect(mockOnPress).toHaveBeenCalled());
  });
});
