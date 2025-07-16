import React from 'react';

// Components
import { ConfirmGiftPurchase } from '../../../components/cash-out/confirm-purchase';

// Mock Utils
import { renderWithProviders } from '../../../../.jest/store';

jest.mock('react-native-safe-area-context');
jest.mock('../../../utils/amounts');
jest.mock('../../../utils/string');
jest.mock('../../../router/navigation-service');
jest.mock('lottie-react-native', () => 'LottieView');

describe('ConfirmGiftPurchase', () => {
  const defaultProps = {
    invoiceParam: {
      probeInvoice: 'test-probe-invoice',
      decodedState: { invoiceDetails: { lnRequest: 'random' } },
      invoice: 'random',
    },
    account: { data: { email: 'test@example.com' } },
    theme: {
      colors: { textPrimary: '#000', neutralText: '#888', background5: '#fff', bottomSheetBackgroundColor: '#f0f0f0' },
    },
    isPaid: false,
    isLoading: false,
    isAttemptingPayment: false,
    setIsPaid: jest.fn(),
    setDecodedState: jest.fn(),
    fetchBTCUSD: jest.fn(),
    endProcessTimeout: jest.fn(),
    probeInvoice: jest.fn(),
    handleClose: jest.fn(),
    oauthType: 'google',
    bitrefillPurchaseAnalytics: jest.fn(),
    invoice: jest.fn(),
    clearBottomSheet: jest.fn(),
  };

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<ConfirmGiftPurchase {...defaultProps} />);
    expect(getByText('Confirm your purchase')).toBeTruthy();
  });
});
