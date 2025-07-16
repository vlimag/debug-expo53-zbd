import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { SUCCESS_ACTION_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { SUCCESS_TYPE_LNURL_PAY } from '../../constants/success-action';

// Screens
import { SuccessActionScreen } from '../../screens/success-action';

// Jest Utils
import { renderWithProviders } from '../../../.jest/store';

describe('Peer Payment Screen Tests', () => {
  test('Component renders', () => {
    const component = (
      <SuccessActionScreen
        type={SUCCESS_TYPE_LNURL_PAY}
        fetchWallet={() => {}}
        resetKeyboardData={() => {}}
        resetKeyboardForm={() => {}}
        theme={{
          colors: themes.light,
        }}
        setHasRenderedScreen={() => {}}
        account={{
          data: {},
        }}
        navigation={{}}
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = findByTestId(SUCCESS_ACTION_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
