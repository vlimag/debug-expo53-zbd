import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Jest
import { renderWithProviders } from '../../../../../.jest/store';

// Components
import { ActivityEarningsBanner } from '../../../../components/earn/activity/earnings-banner';

// Navigation
import { navigate } from '../../../../router/navigation-service';

// Constants
import { AFFILIATE_ROUTE } from '../../../../constants/routes';

jest.mock('../../../../router/navigation-service', () => ({
  navigate: jest.fn(),
}));

jest.mock('../../../../hooks/query/useEarnPendingEarnings', () => ({
  useEarnPendingEarnings: () => ({
    data: 10000,
    isLoading: false,
  }),
}));

jest.mock('../../../../hooks/useAmountInPreferredCurrency', () => ({
  useAmountInPreferredCurrency: () => ({
    amountInPreferredCurrency: '1.00',
    symbolInPreferredCurrency: 'USD',
  }),
}));

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: jest.fn((selector) => {
    if (selector.name === 'selectPlaidLinkedAccounts') return [];
    if (selector.name === 'selectFiatBTCUSD') return '20000';
    return null;
  }),
}));

describe('ActivityEarningsBanner', () => {
  it('renders without crashing', () => {
    const { getByText } = renderWithProviders(<ActivityEarningsBanner />);
    expect(getByText('Your Pending Earnings:')).toBeDefined();
  });

  it('displays correct amounts mode', () => {
    const { getByText } = renderWithProviders(<ActivityEarningsBanner />);
    expect(getByText('10,000')).toBeDefined();
    expect(getByText('$1.00 USD')).toBeDefined();
  });

  it('shows referral banner by default', () => {
    const { getByText } = renderWithProviders(<ActivityEarningsBanner />);
    expect(getByText('Invite a friend & get a match of their earnings')).toBeDefined();
  });

  it('shows ID verification banner when handler is provided', () => {
    const mockHandler = jest.fn();
    const { getByText } = renderWithProviders(<ActivityEarningsBanner onIdVerificationClicked={mockHandler} />);
    expect(getByText('Verify your account to get paid faster')).toBeDefined();
  });

  it('navigates to affiliate route when referral banner is clicked', () => {
    const { getByText } = renderWithProviders(<ActivityEarningsBanner />);
    fireEvent.press(getByText('Invite a friend & get a match of their earnings'));
    expect(navigate).toHaveBeenCalledWith(AFFILIATE_ROUTE);
  });
});
