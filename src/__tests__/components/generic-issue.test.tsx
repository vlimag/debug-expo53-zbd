/* eslint-env jest */
import React from 'react';
import { GENERIC_ISSUE_WRAPPER } from '../../constants/tests';

import { renderWithProviders } from '../../../.jest/store';
import { GenericIssue } from '../../components/generic-issue';

jest.setTimeout(30000);

describe('Generi Issue Component', () => {
  test('Component renders fine', () => {
    const component = (
      <GenericIssue
        title="Account Issue Detected"
        description="We actively monitor the ZBD app and have found an issue with your account. Please reach out to customer service for more details."
        buttonLabel="Contact Support"
        buttonOnClick={() => {}}
        ableToNavigateBack
      />
    );
    const { getByTestId } = renderWithProviders(component);
    const wrapper = getByTestId(GENERIC_ISSUE_WRAPPER);
    expect(wrapper).toBeDefined();
  });
});
