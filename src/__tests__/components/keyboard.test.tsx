import React from 'react';

// Components
import { Keyboard } from '../../components/keyboard';

// Constants
import { themes } from '../../theme/themes';

// Mock Utils
import { renderWithProviders } from '../../../.jest/store';

jest.mock('react-native-animatable', () => ({
  createAnimatableComponent: jest.fn(() => 'AnimatableText'),
}));

jest.mock('../../utils/vibrate', () => ({
  vibrate: jest.fn(),
}));

jest.mock('../../utils/iphone-x', () => ({
  isIphoneX: jest.fn(),
}));

describe('Keyboard', () => {
  const defaultProps = {
    unit: 'SAT',
    theme: { colors: themes.light },
    kind: 'PAY_REQUEST',
    amount: '0',
    payload: {},
    shouldShake: false,
    customScale: 1,
    marginBottom: 0,
    setShouldShake: jest.fn(),
    CustomTouchable: jest.fn(),
    customStyle: {},
    customBorderColor: '',
    isPressable: true,
    toggleKeyboardUnit: jest.fn(),
    addKeyboardAmount: jest.fn(),
    deleteKeyboardAmount: jest.fn(),
    setKeyboardAmount: jest.fn(),
    minimumAmount: '0',
    maximumAmount: '1000000',
  };

  it.only('renders correctly', () => {
    const { getByTestId } = renderWithProviders(<Keyboard {...defaultProps} />);
    expect(getByTestId('keyboard')).toBeTruthy();
  });
});
