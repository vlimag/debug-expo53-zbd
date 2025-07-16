import React from 'react';
import { QROAuth2Screen } from '../../screens/qrcode-oauth2';
import { renderWithProviders } from '../../../.jest/store';

describe('QROAuth2Container', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <QROAuth2Screen
        route={{
          params: {},
        }}
        navigation={{
          goBack: jest.fn(),
        }}
      />
    );
    expect(getByText('Pair your ZBD App with')).toBeDefined();
    expect(getByText('would like to access the following data related to your ZBD account:')).toBeDefined();
  });
});
