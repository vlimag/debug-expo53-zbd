import React from 'react';
import { useRoute } from '@react-navigation/native';

// Utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { RewardsSdkScreen } from '../../screens/rewards-sdk';

// Mock the useRoute hook
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useRoute: jest.fn(),
}));

describe('RewardsSdkScreen Tests', () => {
  beforeEach(() => {
    // Mock the useRoute implementation
    (useRoute as jest.Mock).mockReturnValue({
      params: {
        rewardsUserId: '123',
      },
    });
  });

  it('renders without crashing and displays correct text', () => {
    const { getByText } = renderWithProviders(<RewardsSdkScreen />);

    // Check if the title is rendered
    expect(getByText('Link your ZBD account')).toBeTruthy();

    // Check if the button text is rendered
    expect(getByText('Link game and earn!')).toBeTruthy();
  });
});
``;
