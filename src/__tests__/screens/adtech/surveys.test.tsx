import * as React from 'react';

// Constants
import { SURVEYS_SCREEN_WRAPPER_ID } from '../../../constants/tests';

// Screens
import { SurveysScreen } from '../../../screens';

// Utils
import { renderWithProviders as render } from '../../../../.jest/store';

jest.setTimeout(30000);
describe('Survey Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SurveysScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(SURVEYS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
