import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Jest
import { renderWithProviders } from '../../../.jest/store';

// Utils
import * as navigationService from '../../router/navigation-service';

// Screens
import { BitlabsContestScreen } from '../../screens';

jest.mock('../../router/navigation-service');
jest.mock('../../utils/bitlabs-sdk');
jest.mock('../../services/unleash');
jest.mock('../../hooks/useBitlabs', () => ({
  useBitlabs: jest.fn().mockReturnValue({
    surveys: [
      { id: '1', category: { icon_url: 'test-url', name: 'Test Category' }, loi: 10, value: 100 },
      { id: '2', category: { icon_url: 'test-url', name: 'Test Category' }, loi: 15, value: 150 },
    ],
  }),
}));

describe('BitlabsContest', () => {
  const mockProps = {
    route: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', async () => {
    const { getByText } = renderWithProviders(<BitlabsContestScreen {...mockProps} />);
    expect(getByText('Bitlabs Sats Spree!')).toBeTruthy();
    expect(getByText('Get started to win')).toBeTruthy();
  });

  it('navigates to FAQ when FAQ link is pressed', () => {
    const { getByText } = renderWithProviders(<BitlabsContestScreen {...mockProps} />);
    const faqLink = getByText('Contest FAQ →');
    fireEvent.press(faqLink);
    expect(navigationService.goToUrl).toHaveBeenCalledWith(
      'https://zebedeeio.notion.site/ZBD-s-Bitlabs-Contest-FAQ-6da35086e5274ba2b6ebc9d1a1d91127?pvs=4',
      'FAQ'
    );
  });
});
