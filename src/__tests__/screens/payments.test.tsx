import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';

// Screens
import { PaymentsScreen } from '../../screens/payments';

// Mock Utils
import { renderWithProviders } from '../../../.jest/store';
import { waitFor } from '../../../.jest/wait-for-override';

// Services
import * as currencyService from '../../services/currency';

// Utils
import * as toastUtils from '../../utils/toast';
import * as Vibration from '../../utils/vibrate';

// Constants
import {
  CREATE_INVOICE_KEYBOARD_TYPE,
  PAY_REQUEST_KEYBOARD_TYPE,
  WITHDRAW_REQUEST_KEYBOARD_TYPE,
} from '../../constants/keyboard';
import { PAY_REQUEST_ROUTE } from '../../constants/routes';
import { FIAT_UNIT } from '../../constants/units';
import { PAY } from '../../constants/payments';

jest.mock('../../services/currency');
jest.mock('../../utils/toast');
jest.mock('../../router/navigation-service');
jest.mock('../../utils/iphone-x', () => ({
  isIphoneX: jest.fn(() => false),
}));

const spyVibrate = jest.spyOn(Vibration, 'vibrate');

describe('PaymentsScreen', () => {
  const mockProps = {
    theme: { colors: { requestBackground: '#fff' } },
    route: { params: {} },
    wallet: { data: { balance: '1000000' } },
    loading: false,
    keyboard: {
      kind: CREATE_INVOICE_KEYBOARD_TYPE,
      unit: 'SAT',
      amount: '100',
      payload: {},
      label: 'Amount',
    },
    navigation: { navigate: jest.fn() },
    currencyCode: 'USD',
    setKeyboardAmount: jest.fn(),
    resetKeyboardData: jest.fn(),
    toggleKeyboardUnit: jest.fn(),
    deleteKeyboardAmount: jest.fn(),
    clearPeerPaymentSearch: jest.fn(),
    resetKeyboardFormStatus: jest.fn(),
    setPeerPaymentPageTitlePay: jest.fn(),
    setPeerPaymentPageTitleRequest: jest.fn(),
    handlePayRequestKeyboardSubmit: jest.fn(() => ({ shake: true })),
    handlePayRequestInvoiceSubmit: jest.fn(() => ({ shake: true })),
    handleWithdrawRequestKeyboardSubmit: jest.fn(() => ({ shake: true })),
    clickPaymentRequest: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with default props', () => {
    const { getByText } = renderWithProviders(<PaymentsScreen {...mockProps} />);
    expect(getByText('Request or Pay')).toBeTruthy();
    expect(getByText('Pay')).toBeTruthy();
    expect(getByText('Request')).toBeTruthy();
  });

  it('renders correctly for PAY_REQUEST_KEYBOARD_TYPE', () => {
    const props = {
      ...mockProps,
      keyboard: { ...mockProps.keyboard, kind: PAY_REQUEST_KEYBOARD_TYPE },
    };
    const { getByText } = renderWithProviders(<PaymentsScreen {...props} />);
    expect(getByText('Choose Amount')).toBeTruthy();
    expect(getByText('Submit')).toBeTruthy();
  });

  it('handles pay action correctly', async () => {
    const { getByText } = renderWithProviders(<PaymentsScreen {...mockProps} />);

    const payButton = getByText('Pay');
    fireEvent.press(payButton);

    await waitFor(() => {
      expect(mockProps.setPeerPaymentPageTitlePay).toHaveBeenCalled();
      expect(mockProps.navigation.navigate).toHaveBeenCalledWith(PAY_REQUEST_ROUTE, expect.any(Object));
    });
  });

  it('handles request action correctly', async () => {
    const { getByText } = renderWithProviders(<PaymentsScreen {...mockProps} />);

    const requestButton = getByText('Request');
    fireEvent.press(requestButton);

    await waitFor(() => {
      expect(mockProps.setPeerPaymentPageTitleRequest).toHaveBeenCalled();
      expect(mockProps.clickPaymentRequest).toHaveBeenCalled();
      expect(mockProps.navigation.navigate).toHaveBeenCalledWith(PAY_REQUEST_ROUTE, expect.any(Object));
    });
  });

  it('converts currency correctly when unit is FIAT', async () => {
    const fiatProps = {
      ...mockProps,
      keyboard: { ...mockProps.keyboard, unit: FIAT_UNIT, amount: '10' },
    };

    jest.spyOn(currencyService, 'currencyToMsats').mockResolvedValue(1000000);
    jest.spyOn(currencyService, 'mSatsToCurrency').mockResolvedValue('10');

    const { getByText } = renderWithProviders(<PaymentsScreen {...fiatProps} />);

    const payButton = getByText('Pay');
    fireEvent.press(payButton);

    await waitFor(() => {
      expect(currencyService.currencyToMsats).toHaveBeenCalledWith('10');
      expect(mockProps.navigation.navigate).toHaveBeenCalledWith(PAY_REQUEST_ROUTE, {
        amount: 1000000,
        inLocalCurrency: '$10.00',
      });
    });
  });

  it('shows error toast when not enough funds', async () => {
    const props = {
      ...mockProps,
      wallet: { data: { balance: '500' } },
      keyboard: { ...mockProps.keyboard, amount: '1000' },
    };

    const { getByText } = renderWithProviders(<PaymentsScreen {...props} />);

    const payButton = getByText('Pay');
    await act(async () => {
      fireEvent.press(payButton);
    });

    await waitFor(() => {
      expect(toastUtils.toastError).toHaveBeenCalledWith('Not enough funds in Wallet.');
    });
  });

  it('handles withdraw request correctly', async () => {
    const props = {
      ...mockProps,
      keyboard: {
        ...mockProps.keyboard,
        kind: WITHDRAW_REQUEST_KEYBOARD_TYPE,
        payload: { data: { minWithdrawable: 0, maxWithdrawable: 100 } },
      },
    };

    const { getByText } = renderWithProviders(<PaymentsScreen {...props} />);

    const submitButton = getByText('Submit');
    await act(async () => {
      fireEvent.press(submitButton);
    });

    await waitFor(() => {
      expect(mockProps.handleWithdrawRequestKeyboardSubmit).toHaveBeenCalled();
    });

    await waitFor(() => expect(spyVibrate).toHaveBeenCalled());
  });

  it('handles pay request correctly', async () => {
    const props = {
      ...mockProps,
      keyboard: {
        ...mockProps.keyboard,
        unit: FIAT_UNIT,
        kind: PAY_REQUEST_KEYBOARD_TYPE,
        amount: '10',
        payload: { data: { minWithdrawable: 0, maxWithdrawable: 100 } },
      },
    };

    const { getByText } = renderWithProviders(<PaymentsScreen {...props} />);

    const submitButton = getByText('Submit');
    await act(async () => {
      fireEvent.press(submitButton);
    });

    await waitFor(() => {
      expect(mockProps.handlePayRequestKeyboardSubmit).toHaveBeenCalled();
    });

    await waitFor(() => expect(spyVibrate).toHaveBeenCalled());
  });

  it('handles create request correctly', async () => {
    const props = {
      ...mockProps,
      keyboard: {
        ...mockProps.keyboard,
        unit: FIAT_UNIT,
        kind: CREATE_INVOICE_KEYBOARD_TYPE,
        amount: '10',
        payload: { data: { minWithdrawable: 0, maxWithdrawable: 100 } },
      },
    };

    jest.spyOn(currencyService, 'currencyToMsats').mockResolvedValue(1000000);

    const { getByText } = renderWithProviders(<PaymentsScreen {...props} />);

    const requestButton = getByText('Request');
    await act(async () => {
      fireEvent.press(requestButton);
    });

    await waitFor(() => {
      expect(mockProps.navigation.navigate).toHaveBeenCalledWith(PAY_REQUEST_ROUTE, {
        amount: 1000000,
        inLocalCurrency: '$10.00',
      });
    });
  });

  it('renders correct title based on params', () => {
    const propsWithPayType = {
      ...mockProps,
      route: { params: { type: PAY } },
    };
    const { getByText } = renderWithProviders(<PaymentsScreen {...propsWithPayType} />);
    expect(getByText('Payment Amount')).toBeTruthy();

    const propsWithRequestType = {
      ...mockProps,
      route: { params: { type: 'REQUEST' } },
    };
    const { getByText: getByText2 } = renderWithProviders(<PaymentsScreen {...propsWithRequestType} />);
    expect(getByText2('Request Amount')).toBeTruthy();
  });

  it('handles keyboard input correctly', async () => {
    const { getByTestId } = renderWithProviders(<PaymentsScreen {...mockProps} />);

    const keyboardButton = getByTestId('keyboard-key-1');
    await act(async () => {
      fireEvent.press(keyboardButton);
    });

    await waitFor(() => {
      expect(mockProps.setKeyboardAmount).toHaveBeenCalledWith('1');
    });
  });
});
