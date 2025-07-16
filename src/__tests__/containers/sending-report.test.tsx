import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { SendingReportScreen } from '../../screens/sending-report';

jest.setTimeout(30000);
describe('SendingReportContainer', () => {
  it('renders without crashing success', async () => {
    const { getByText } = renderWithProviders(
      <SendingReportScreen
        navigation={{ dispatch: jest.fn() }}
        route={{
          params: {
            payload: {},
          },
        }}
      />
    );
    expect(getByText('Report')).toBeDefined();
    expect(getByText('Success')).toBeDefined();
    expect(getByText('Payments have been sent!')).toBeDefined();
    expect(getByText('All payments were sent successfully. You can now close this screen.')).toBeDefined();
  });
  it('renders without crashing error', async () => {
    const { getByText } = renderWithProviders(
      <SendingReportScreen
        navigation={{ dispatch: jest.fn() }}
        route={{
          params: {
            payload: {
              error: ['error1'],
            },
          },
        }}
      />
    );
    expect(getByText('Report')).toBeDefined();
    expect(getByText('Error')).toBeDefined();
    expect(getByText("Couldn't send")).toBeDefined();
  });
});
