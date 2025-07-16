import React from 'react';
// Test utils
import { initialAppState, renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';

// Components
import { ZBDGGScreen } from '../../screens/zbdgg';

// API
import * as API from '../../services/api';
import { setupStore } from '../../store';

jest.setTimeout(30000);
jest.spyOn(API, 'getUserStaticCharge').mockImplementation(() =>
  mockSuccessResponse({
    data: {},
  })
);
const accountData = {
  social: {
    website: '',
  },
  username: 'cris',
};
const store = setupStore({ ...initialAppState, account: { ...initialAppState.account, data: accountData } });
describe('ZBDGGContainer', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<ZBDGGScreen />, {
      store,
    });
    expect(getByText('Your ZBD Page')).toBeDefined();
    expect(getByText('Social Links')).toBeDefined();
    expect(getByText('Enable your ZBD Webpage')).toBeDefined();
    expect(getByText('Page Content')).toBeDefined();
    expect(getByText('Description')).toBeDefined();
    expect(getByText('Thank you message')).toBeDefined();
    expect(getByText(`zbd.gg/${accountData.username}`)).toBeDefined();
    expect(getByText('Save')).toBeDefined();
  });
});
