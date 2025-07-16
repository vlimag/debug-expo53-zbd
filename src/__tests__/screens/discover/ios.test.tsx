import React from 'react';
// Test utils
import { renderWithProviders } from '../../../../.jest/store';

// Components
import { BlogIOS } from '../../../screens/main-tabs/blog-ios';

jest.setTimeout(30000);
describe('BlogIOS', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<BlogIOS />);
    expect(getByText('From The Blog'));
    expect(getByText('Read more'));
    expect(getByText('Join Our Gaming Community'));
  });
});
