import * as React from 'react';

// Constants
import { CHOOSE_AMOUNT_WRAPPER_ID } from '../../constants/tests';

// Screens
import { ChooseAmountScreen } from '../../screens';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Choose Amount Screen Tests', () => {
  test('Component renders', async () => {
    const component = <ChooseAmountScreen navigation={{}} route={() => {}} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CHOOSE_AMOUNT_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
