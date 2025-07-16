import React from 'react';

// Components
import { CashOutSummary } from '../../components/cash-out/cashout-summary';

// Tests
import { renderWithProviders } from '../../../.jest/store';

const mockDispatch = jest.fn();

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
}));

jest.mock('../../services/lnurl', () => ({
  doLnurlPay: jest.fn().mockResolvedValue({}),
}));

jest.mock('../../actions/pay-invoice', () => ({
  payInvoice: jest.fn().mockReturnValue({ type: 'PAY_INVOICE', payload: payInvoiceMockPayload }),
}));

jest.mock('../../actions/create-invoice', () => ({
  createInvoice: jest.fn().mockReturnValue({ type: 'CREATE_INVOICE', payload: createInvoiceMockPayload }),
}));

const payInvoiceMockPayload = {
  amount: 1000,
  invoice: 'invoice',
  comment: 'comment',
};

const createInvoiceMockPayload = {
  noNavigation: true,
  amount: 1000,
  walletId: '9a582a97-b78f-4d91-b70e-069c1f82d5ba',
  description: 'Payment request',
};

describe('CashOutSummary', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  test('CashOutSummary renders correctly', () => {
    const { getByText } = renderWithProviders(
      <CashOutSummary
        partner={{
          lnAddress: 'lnAddress',
          name: 'name',
        }}
        selectedValue="0"
      />
    );
    expect(getByText('Drag to Confirm')).toBeDefined();
  });
});
