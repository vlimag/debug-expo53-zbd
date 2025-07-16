import React from 'react';

// Constants
import { LIGHTING_ADDRESS_SCREEN_ID } from '../../../constants/tests';

// Jest
import { renderWithProviders } from '../../../../.jest/store';
import { AboutLightningAddress } from '../../../screens';

jest.setTimeout(10000);

describe('Home Tab Screen Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders without crashing', () => {
    const { getByTestId } = renderWithProviders(<AboutLightningAddress />);
    expect(getByTestId(LIGHTING_ADDRESS_SCREEN_ID)).toBeDefined();
  });
});
