import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Components
import { SwitchWithIcon } from '../../../components/atoms/switch-with-icon';

// Mock Utils
import { renderWithProviders } from '../../../../.jest/store';

// Constants
import { SWITCH_WITH_ICON_OPTION_ICON } from '../../../constants/tests';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

describe('SwitchWithIcon', () => {
  const mockOptions = [
    { label: 'Option 1', value: 'option1', icon: 'icon1', iconType: 'type1' },
    { label: 'Option 2', value: 'option2', icon: 'icon2', iconType: 'type2' },
  ];

  const defaultProps = {
    width: 300,
    options: mockOptions,
    onActiveChange: jest.fn(),
    initialActive: 'option1',
  };

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<SwitchWithIcon {...defaultProps} />);
    expect(getByText('Option 1')).toBeTruthy();
    expect(getByText('Option 2')).toBeTruthy();
  });

  it('changes active option on press', () => {
    const { getByText } = renderWithProviders(<SwitchWithIcon {...defaultProps} />);
    const option2 = getByText('Option 2');
    fireEvent.press(option2);
    expect(defaultProps.onActiveChange).toHaveBeenCalledWith('option2');
  });

  it('renders icon when provided', async () => {
    const { getByTestId } = renderWithProviders(<SwitchWithIcon {...defaultProps} />);
    const icon = getByTestId(`${SWITCH_WITH_ICON_OPTION_ICON}-${0}`);
    expect(icon).toBeDefined();
  });
});
