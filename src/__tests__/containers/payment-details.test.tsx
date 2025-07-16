import React from 'react';
// Test utils
import moment from 'moment';
import { renderWithProviders } from '../../../.jest/store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { PaymentDetailsContainer } from '../../containers/payment-details';

// Utils
import * as InvoiceUtils from '../../utils/invoices';
import { formatMsatToSat } from '../../utils/amounts';
// API
import * as API from '../../services/api';

// Services
import * as CurrencyService from '../../services/currency';
import { mockErrorResponse } from '../../../.jest/mock-utils';

jest.setTimeout(30000);
const invoiceDetails = {
  amount: '1000',
  lnRequest: '',
  lnExpiresAt: moment().add(1, 'day').format(),
  description: 'no description',
  destination: 'unknown',
  descriptionHash: 'this hash',
};
jest.spyOn(InvoiceUtils, 'decodeInvoice').mockImplementation(() => invoiceDetails);
jest.spyOn(CurrencyService, 'mSatsToCurrency').mockImplementation((amount) => Promise.resolve(`${amount} USD`));
jest.spyOn(API, 'postProbeInvoice').mockImplementation(() =>
  mockErrorResponse(
    JSON.stringify({
      data: {},
    })
  )
);
describe('PaymentDetailsContainer', () => {
  it('renders without crashing', async () => {
    const route = {
      params: {
        data: {
          invoice: 'test',
        },
      },
    };
    const { getByText } = renderWithProviders(<PaymentDetailsContainer route={route} />);
    expect(getByText('Payment')).toBeDefined();
    await waitFor(() => expect(getByText('Sending Payment')).toBeDefined());
    expect(getByText('Cancel')).toBeDefined();
    await waitFor(() => expect(getByText(formatMsatToSat(invoiceDetails.amount))).toBeDefined());
    expect(getByText('Description')).toBeDefined();
    expect(getByText(invoiceDetails.description)).toBeDefined();
  });
});
