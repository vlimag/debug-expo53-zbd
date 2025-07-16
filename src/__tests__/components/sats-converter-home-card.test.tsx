/* eslint-env jest */
import React from 'react';
import { SATS_CONVERTER_HOME_TOOL_WRAPPER } from '../../constants/tests';

import { renderWithProviders } from '../../../.jest/store';
import { SatsConverterToolCard } from '../../components/sats-converter/sats-converter-home-card';

jest.setTimeout(30000);

describe('Sats Converter Component', () => {
  test('Component renders fine', () => {
    const component = <SatsConverterToolCard />;
    const { getByTestId } = renderWithProviders(component);
    const wrapper = getByTestId(SATS_CONVERTER_HOME_TOOL_WRAPPER);
    expect(wrapper).toBeDefined();
  });
});
