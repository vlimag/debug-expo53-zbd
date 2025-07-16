import * as React from 'react';

// Constants
import { LINK_LIGHTNING_ADDR_WRAPPER_ID } from '../../constants/tests';

// Screens
import { LinkLightningAddressScreen } from '../../screens';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Link Lightning Addr Screen Tests', () => {
  test('Component renders', async () => {
    const component = <LinkLightningAddressScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(LINK_LIGHTNING_ADDR_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
