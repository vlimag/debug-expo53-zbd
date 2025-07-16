import * as React from 'react';

// Constants
import { BITNOB_DENIED_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { BitnobDenied } from '../../screens/bitnob-denied';

// Jest Utils
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Bitnob Denied Screen Tests', () => {
  test('Component renders', async () => {
    const component = <BitnobDenied />;
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(BITNOB_DENIED_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
