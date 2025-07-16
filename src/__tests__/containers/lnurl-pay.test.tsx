import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { LNURLPayContainer } from '../../containers/lnurl-pay';

// Utils
import { formatMsatToSat } from '../../utils/amounts';

jest.setTimeout(30000);
describe('LNURLPayContainer', () => {
  it('renders without crashing', async () => {
    const route = {
      params: {
        data: {
          minSendable: 1000,
          maxSendable: 10000,
          commentAllowed: false,
          decodedMetadata: [
            ['image/abc', ''],
            ['text/identifier', ''],
          ],
        },
      },
    };
    const { getByText } = renderWithProviders(<LNURLPayContainer route={route} />);
    expect(getByText('Payment')).toBeDefined();
    expect(getByText('Custom Amount')).toBeDefined();
    expect(getByText(formatMsatToSat(route.params.data.minSendable))).toBeDefined();
    expect(getByText(formatMsatToSat(route.params.data.maxSendable))).toBeDefined();
    expect(getByText('Cancel')).toBeDefined();
    expect(getByText('Confirm & Pay')).toBeDefined();
  });
});
