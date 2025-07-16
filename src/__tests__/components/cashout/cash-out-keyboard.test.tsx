import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Components
import { CashOutKeyboard } from '../../../components/cash-out/cash-out-keyboard';

// Services
import { navigate } from '../../../router/navigation-service';

// Constants
import { CASHOUT_KEYBOARD_ACTIVITY_INDICATOR_TEST_ID, CASHOUT_SWAP_BUTTON_TEST_ID } from '../../../constants/tests';

// Mock Utils
import { waitFor } from '../../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../../.jest/store';

jest.mock('../../../router/navigation-service');
jest.mock('../../../actions/keyboard');
jest.mock('../../../services/currency');
jest.mock('../../../utils/number');
jest.mock('../../../utils/amounts');

describe('CashOutKeyboard', () => {
  const mockDispatch = jest.fn();
  const defaultProps = {
    cta: { action: jest.fn(), label: 'Preview Withdrawal' },
    balance: 1000000,
    isTopUp: false,
    invoice: 'test-invoice',
    partner: { name: 'Test Partner' },
    closeKeyboard: jest.fn(),
    selectedValue: 100000,
    setSelectedValue: jest.fn(),
    onlyKeyboard: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDispatch.mockClear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders correctly', async () => {
    const { getByText, getByTestId } = renderWithProviders(<CashOutKeyboard {...defaultProps} />);

    expect(getByText('Preview Withdrawal')).toBeTruthy();
    const digitButton0 = getByTestId('keyboard-key-9');
    const digitButton1 = getByTestId('keyboard-key-9');
    const digitButton2 = getByTestId('keyboard-key-9');
    const digitButton3 = getByTestId('keyboard-key-9');
    const digitButton4 = getByTestId('keyboard-key-9');
    const digitButton5 = getByTestId('keyboard-key-9');
    const digitButton6 = getByTestId('keyboard-key-9');
    const digitButton7 = getByTestId('keyboard-key-9');
    const digitButton8 = getByTestId('keyboard-key-9');
    const digitButton9 = getByTestId('keyboard-key-9');
    expect(digitButton0).toBeDefined();
    expect(digitButton1).toBeDefined();
    expect(digitButton2).toBeDefined();
    expect(digitButton3).toBeDefined();
    expect(digitButton4).toBeDefined();
    expect(digitButton5).toBeDefined();
    expect(digitButton6).toBeDefined();
    expect(digitButton7).toBeDefined();
    expect(digitButton8).toBeDefined();
    expect(digitButton9).toBeDefined();
  });

  it('displays loading state initially', async () => {
    const { getByTestId } = renderWithProviders(<CashOutKeyboard {...defaultProps} />);

    expect(getByTestId(CASHOUT_KEYBOARD_ACTIVITY_INDICATOR_TEST_ID)).toBeDefined();
  });

  it('calls closeKeyboard when Close Keyboard button is pressed', () => {
    const { getByText } = renderWithProviders(<CashOutKeyboard {...defaultProps} />);

    const closeButton = getByText('Close Keyboard');
    fireEvent.press(closeButton);

    expect(defaultProps.closeKeyboard).toHaveBeenCalled();
  });

  it('calls cta.action when Preview Withdrawal button is pressed', () => {
    const { getByText } = renderWithProviders(<CashOutKeyboard {...defaultProps} />);

    const previewButton = getByText('Preview Withdrawal');
    fireEvent.press(previewButton);

    expect(defaultProps.cta.action).toHaveBeenCalledWith(defaultProps.selectedValue);
  });

  it('navigates to PREVIEW_CASHOUT_ROUTE when Preview Withdrawal button is pressed and cta.action is not provided', () => {
    const props = { ...defaultProps, cta: {} };
    const { getByText } = renderWithProviders(<CashOutKeyboard {...props} />);

    const previewButton = getByText('Preview Withdrawal');
    fireEvent.press(previewButton);

    expect(navigate).toHaveBeenCalledWith('PREVIEW_CASHOUT_ROUTE', {
      partner: props.partner,
      selectedValue: props.selectedValue,
      invoice: props.invoice,
    });
  });

  it('handles swap between fiat and sats correctly', async () => {
    const { getByTestId, getAllByText } = renderWithProviders(<CashOutKeyboard {...defaultProps} />);

    const swapButton = getByTestId(CASHOUT_SWAP_BUTTON_TEST_ID);
    expect(swapButton).toBeDefined();
    fireEvent.press(swapButton);

    await waitFor(() => {
      expect(getAllByText('sats')).toHaveLength(2);
    });
  });
});
