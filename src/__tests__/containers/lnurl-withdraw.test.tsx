import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { LNURLWithdrawContainer } from '../../containers/lnurl-withdraw';

// Utils
import { formatMsatToSat } from '../../utils/amounts';

jest.setTimeout(30000);
describe('LNURLWithdrawContainer', () => {
  it('renders without crashing', async () => {
    const route = {
      params: {
        data: {
          minWithdrawable: 1000,
          maxWithdrawable: 10000,
          commentAllowed: false,
          decodedMetadata: [
            ['image/abc', ''],
            ['text/identifier', ''],
          ],
        },
      },
    };
    const { getByText } = renderWithProviders(<LNURLWithdrawContainer route={route} />);
    expect(getByText('Receive')).toBeDefined();
    expect(getByText(formatMsatToSat(route.params.data.minWithdrawable))).toBeDefined();
    expect(getByText(formatMsatToSat(route.params.data.maxWithdrawable))).toBeDefined();
    expect(getByText('Choose Desired Amount')).toBeDefined();
    expect(getByText('Custom Amount')).toBeDefined();
    expect(getByText('Cancel')).toBeDefined();
  });
});
