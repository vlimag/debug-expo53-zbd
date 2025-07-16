import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { CREATE_VOUCHERS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { CreateVoucherScreen } from '../../screens/voucher-create';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Create Voucher Details Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <CreateVoucherScreen
        theme={{
          colors: themes.light,
        }}
        wallet={{}}
        createVoucher={jest.fn()}
        navigation={{}}
        voucher={{}}
        account={{
          data: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CREATE_VOUCHERS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
