import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { VoucherDetailsContainer } from '../../containers/voucher-details';

// Constants
import { TRANSACTION_STATUS, TRANSACTION_TYPES } from '../../constants/transactions';
import { formatMsatToSat } from '../../utils/amounts';

jest.setTimeout(30000);
const voucher = {
  code: '132',
  amount: 10000,
  walletId: '123',
  label: 'custom transaction',
  value: 1000,
  description: 'for testing',
};
describe('VoucherDetailsContainer', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <VoucherDetailsContainer
        route={{
          params: {
            transaction: {
              status: TRANSACTION_STATUS.COMPLETED,
              type: TRANSACTION_TYPES.PAYMENT,
            },
            voucher,
          },
        }}
      />
    );
    expect(getByText('Details')).toBeDefined();
    expect(getByText(voucher.description)).toBeDefined();
    expect(getByText('Revoke')).toBeDefined();
    expect(getByText('Copy')).toBeDefined();
    expect(getByText('Share')).toBeDefined();
    expect(getByText(formatMsatToSat(voucher.amount))).toBeDefined();
  });
});
