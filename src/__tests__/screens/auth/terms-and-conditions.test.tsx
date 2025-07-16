import * as React from 'react';

// Constants
import { GOOGLE_TYPE } from '../../../constants/auth';
import { TERMS_AND_CONDITIONS_BTN_ID } from '../../../constants/tests';

// Screens
import { TermsAndConditionsScreen } from '../../../screens';

// Utils
import { renderWithProviders as render } from '../../../../.jest/store';

jest.setTimeout(30000);
describe('Terms and Conditions Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <TermsAndConditionsScreen
        route={{
          params: { provider: GOOGLE_TYPE },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(TERMS_AND_CONDITIONS_BTN_ID);
    expect(wrapperView).toBeDefined();
  });
});
