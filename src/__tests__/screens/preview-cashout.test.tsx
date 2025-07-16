import * as React from 'react';

// Constants
import { PREVIEW_CASHOUT_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { PreviewCashoutScreen } from '../../screens/preview-cashout';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

describe('Preview Cashout Screen Tests', () => {
  test('Component renders', () => {
    const component = (
      <PreviewCashoutScreen
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = findByTestId(PREVIEW_CASHOUT_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
